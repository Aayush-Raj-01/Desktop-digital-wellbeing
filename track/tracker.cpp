#include <windows.h>
#include <tlhelp32.h>

#include "sqlite3.h"
#include <cstdlib>  // atoi
#include <cstddef>  // offsetof
#include <utility>  // move
#include <algorithm>
#include <atomic>
#include <cctype>
#include <chrono>
#include <condition_variable>
#include <csignal>
#include <cstdint>
#include <cstdio>
#include <ctime>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <mutex>
#include <sstream>
#include <string>
#include <thread>
#include <unordered_map>
#include <unordered_set>
#include <vector>

using namespace std;

namespace {

// ---------------------------------------------------------------------------
// String & Path Utilities
// ---------------------------------------------------------------------------

string toLowerAscii(string s) {
  transform(s.begin(), s.end(), s.begin(),
            [](unsigned char c) { return static_cast<char>(tolower(c)); });
  return s;
}

string trimWhitespace(const string &s) {
  const string whitespace = " \t\r\n";
  size_t start = s.find_first_not_of(whitespace);
  if (start == string::npos)
    return "";
  size_t end = s.find_last_not_of(whitespace);
  return s.substr(start, end - start + 1);
}

string jsonEscape(const string &s) {
  string out;
  out.reserve(s.size() + 8);
  for (unsigned char c : s) {
    switch (c) {
    case '\"':
      out += "\\\"";
      break;
    case '\\':
      out += "\\\\";
      break;
    case '\b':
      out += "\\b";
      break;
    case '\f':
      out += "\\f";
      break;
    case '\n':
      out += "\\n";
      break;
    case '\r':
      out += "\\r";
      break;
    case '\t':
      out += "\\t";
      break;
    default:
      if (c < 0x20) {
        char buf[8];
        snprintf(buf, sizeof(buf), "\\u%04x", c);
        out += buf;
      } else {
        out += static_cast<char>(c);
      }
      break;
    }
  }
  return out;
}

string getExecutableDirectory() {
  char buffer[MAX_PATH] = {0};
  DWORD len = GetModuleFileNameA(nullptr, buffer, MAX_PATH);
  if (len == 0 || len >= MAX_PATH)
    return ".";
  string fullPath(buffer, len);
  size_t pos = fullPath.find_last_of("\\/");
  if (pos == string::npos)
    return ".";
  return fullPath.substr(0, pos);
}

string joinPath(const string &dir, const string &filename) {
  if (dir.empty() || dir == ".")
    return filename;
  char last = dir.back();
  if (last == '\\' || last == '/')
    return dir + filename;
  return dir + "\\" + filename;
}

string formatLocalTimestamp(time_t t) {
  struct tm tmBuf {};
  localtime_s(&tmBuf, &t);
  char buf[32];
  strftime(buf, sizeof(buf), "%Y-%m-%d %H:%M:%S", &tmBuf);
  return string(buf);
}

// ---------------------------------------------------------------------------
// Configuration & CLI Arguments
// ---------------------------------------------------------------------------

struct TrackerConfig {
  string dbPath;
  string ignorePath;
  string logPath;
  int scanIntervalMs = 1000;
  int maxScans = 0; // 0 = run until shutdown signal
  bool stdinControl = false;
};

TrackerConfig parseConfig(int argc, char *argv[]) {
  string baseDir = getExecutableDirectory();
  TrackerConfig cfg;
  cfg.dbPath = joinPath(baseDir, "tracetime.db");
  cfg.ignorePath = joinPath(baseDir, "ignored_processes.txt");
  cfg.logPath = joinPath(baseDir, "tracker.log");

  for (int i = 1; i < argc; ++i) {
    string arg = argv[i];
    if (arg == "--db" && i + 1 < argc) {
      cfg.dbPath = argv[++i];
    } else if (arg == "--ignore" && i + 1 < argc) {
      cfg.ignorePath = argv[++i];
    } else if (arg == "--log" && i + 1 < argc) {
      cfg.logPath = argv[++i];
    } else if (arg == "--interval-ms" && i + 1 < argc) {
      int val = atoi(argv[++i]);
      if (val >= 100)
        cfg.scanIntervalMs = val;
    } else if (arg == "--max-scans" && i + 1 < argc) {
      int val = atoi(argv[++i]);
      if (val > 0)
        cfg.maxScans = val;
    } else if (arg == "--stdin-control") {
      cfg.stdinControl = true;
    }
  }
  return cfg;
}

// ---------------------------------------------------------------------------
// Thread-Safe Logger & Frontend JSON Event Emitter
// ---------------------------------------------------------------------------

class Logger {
public:
  explicit Logger(const string &logFilePath) {
    logFile_.open(logFilePath, ios::app);
  }

  void info(const string &msg) { writeLog("INFO", msg); }
  void warn(const string &msg) { writeLog("WARN", msg); }
  void error(const string &msg) {
    writeLog("ERROR", msg);
    emitEvent("error", "\"message\":\"" + jsonEscape(msg) + "\"");
  }

  void emitEvent(const string &type, const string &fieldsJson = "") {
    lock_guard<mutex> lock(ioMutex_);
    cout << "{\"type\":\"" << jsonEscape(type) << "\"";
    if (!fieldsJson.empty()) {
      cout << "," << fieldsJson;
    }
    cout << "}\n" << flush;
  }

private:
  void writeLog(const string &level, const string &msg) {
    lock_guard<mutex> lock(ioMutex_);
    string ts = formatLocalTimestamp(time(nullptr));
    string line = "[" + ts + "] [" + level + "] " + msg;
    if (logFile_.is_open()) {
      logFile_ << line << '\n' << flush;
    }
    if (level == "ERROR" || level == "WARN") {
      cerr << line << '\n' << flush;
    }
  }

  mutex ioMutex_;
  ofstream logFile_;
};

// ---------------------------------------------------------------------------
// Ignored-Process Configuration Manager
// ---------------------------------------------------------------------------

class IgnoreListManager {
public:
  explicit IgnoreListManager(string filePath) : filePath_(move(filePath)) {}

  // Reloads the ignore file if it has changed (or on first load).
  // Preserves the previous ignore list if the file cannot be opened.
  // Returns true if the active ignore set changed.
  bool reloadIfChanged(Logger &logger) {
    WIN32_FILE_ATTRIBUTE_DATA attrData{};
    if (!GetFileAttributesExA(filePath_.c_str(), GetFileExInfoStandard,
                              &attrData)) {
      if (!missingLogged_) {
        logger.warn("Ignore file not found (preserving current list): " +
                    filePath_);
        missingLogged_ = true;
      }
      return false;
    }
    missingLogged_ = false;

    if (hasLoadedOnce_ &&
        CompareFileTime(&attrData.ftLastWriteTime, &lastWriteTime_) == 0 &&
        attrData.nFileSizeLow == lastFileSizeLow_ &&
        attrData.nFileSizeHigh == lastFileSizeHigh_) {
      return false;
    }

    ifstream file(filePath_);
    if (!file.is_open()) {
      logger.warn("Unable to open ignore file (preserving previous list): " +
                  filePath_);
      return false;
    }

    unordered_set<string> nextSet;
    string line;
    while (getline(file, line)) {
      string cleaned = trimWhitespace(line);
      if (cleaned.empty() || cleaned[0] == '#')
        continue;
      nextSet.insert(toLowerAscii(cleaned));
    }

    if (file.bad()) {
      logger.warn("Read error on ignore file (preserving previous list): " +
                  filePath_);
      return false;
    }

    hasLoadedOnce_ = true;
    lastWriteTime_ = attrData.ftLastWriteTime;
    lastFileSizeLow_ = attrData.nFileSizeLow;
    lastFileSizeHigh_ = attrData.nFileSizeHigh;

    if (nextSet == ignored_) {
      return false;
    }

    ignored_ = move(nextSet);
    logger.info("Loaded ignore list (" + to_string(ignored_.size()) +
                " entries) from " + filePath_);
    logger.emitEvent("config_reloaded",
                     "\"count\":" + to_string(ignored_.size()));
    return true;
  }

  bool isIgnored(const string &exeNameLower) const {
    return ignored_.find(exeNameLower) != ignored_.end();
  }

  const unordered_set<string> &entries() const { return ignored_; }

private:
  string filePath_;
  unordered_set<string> ignored_;
  FILETIME lastWriteTime_{0, 0};
  DWORD lastFileSizeLow_ = 0;
  DWORD lastFileSizeHigh_ = 0;
  bool hasLoadedOnce_ = false;
  bool missingLogged_ = false;
};

// ---------------------------------------------------------------------------
// Process Scanning & Tree Grouping
// ---------------------------------------------------------------------------

struct TrackedProcess {
  DWORD pid = 0;
  DWORD parentPID = 0;
  string exeName;
  string exeLower;
  string appName;
  string appKey;
  FILETIME creationTime{0, 0};
  bool hasCreationTime = false;
};

struct AppGroupSummary {
  string appName;
  string appKey;
  vector<DWORD> pids;
};

struct AppMetadataEntry {
  string appKey;
  string displayName;
  string exePath;
};

struct ScanSnapshot {
  unordered_map<DWORD, TrackedProcess> processes;
  unordered_map<string, AppGroupSummary> applications;
  unordered_map<uintptr_t, string> chromeWindows; // hwnd -> tab title
  uintptr_t foregroundHwnd = 0;
  string foregroundAppKey;
  string foregroundAppName;
  bool userPresent = true;
  bool ok = false;
};

struct ChromeEnumContext {
  const unordered_map<DWORD, TrackedProcess> *processes = nullptr;
  unordered_map<uintptr_t, string> *chromeWindows = nullptr;
};

static string wideToUtf8(const wstring &ws) {
  if (ws.empty())
    return "";
  int len = WideCharToMultiByte(CP_UTF8, 0, ws.data(),
                                static_cast<int>(ws.size()), nullptr, 0,
                                nullptr, nullptr);
  if (len <= 0)
    return "";
  string out(static_cast<size_t>(len), '\0');
  WideCharToMultiByte(CP_UTF8, 0, ws.data(), static_cast<int>(ws.size()),
                      &out[0], len, nullptr, nullptr);
  return out;
}

static string stripChromeSuffix(string title) {
  const string suffix = " - Google Chrome";
  if (title.size() > suffix.size() &&
      title.compare(title.size() - suffix.size(), suffix.size(), suffix) == 0) {
    title.erase(title.size() - suffix.size());
  }
  return trimWhitespace(title);
}

static string stripExeSuffix(const string &name) {
  if (name.size() > 4) {
    string tail = toLowerAscii(name.substr(name.size() - 4));
    if (tail == ".exe")
      return name.substr(0, name.size() - 4);
  }
  return name;
}

static string queryExePathByPid(DWORD pid) {
  HANDLE hProcess =
      OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);
  if (hProcess == nullptr)
    return "";
  wchar_t buf[1024] = {0};
  DWORD len = 1024;
  string out;
  if (QueryFullProcessImageNameW(hProcess, 0, buf, &len) && len > 0) {
    out = wideToUtf8(wstring(buf, len));
  }
  CloseHandle(hProcess);
  return out;
}

static string queryFileDescriptionUtf8(const string &exePathUtf8) {
  if (exePathUtf8.empty())
    return "";
  int wlen = MultiByteToWideChar(CP_UTF8, 0, exePathUtf8.data(),
                                 static_cast<int>(exePathUtf8.size()), nullptr,
                                 0);
  if (wlen <= 0)
    return "";
  wstring wpath(static_cast<size_t>(wlen) + 1, L'\0');
  MultiByteToWideChar(CP_UTF8, 0, exePathUtf8.data(),
                      static_cast<int>(exePathUtf8.size()), &wpath[0], wlen);

  static HMODULE hVer = LoadLibraryA("version.dll");
  if (!hVer)
    return "";
  using GetSizeFn = DWORD(WINAPI *)(LPCWSTR, LPDWORD);
  using GetInfoFn = BOOL(WINAPI *)(LPCWSTR, DWORD, DWORD, LPVOID);
  using VerQueryFn = BOOL(WINAPI *)(LPCVOID, LPCWSTR, LPVOID *, PUINT);
  static auto pGetSize = reinterpret_cast<GetSizeFn>(
      GetProcAddress(hVer, "GetFileVersionInfoSizeW"));
  static auto pGetInfo =
      reinterpret_cast<GetInfoFn>(GetProcAddress(hVer, "GetFileVersionInfoW"));
  static auto pVerQuery =
      reinterpret_cast<VerQueryFn>(GetProcAddress(hVer, "VerQueryValueW"));
  if (!pGetSize || !pGetInfo || !pVerQuery)
    return "";

  DWORD dummy = 0;
  DWORD size = pGetSize(wpath.c_str(), &dummy);
  if (size == 0)
    return "";
  vector<uint8_t> data(size);
  if (!pGetInfo(wpath.c_str(), 0, size, data.data()))
    return "";

  LPVOID ptr = nullptr;
  UINT len = 0;
  wchar_t subBlock[128] = L"\\StringFileInfo\\040904b0\\FileDescription";
  if (pVerQuery(data.data(), L"\\VarFileInfo\\Translation", &ptr, &len) &&
      len >= 4 && ptr != nullptr) {
    const uint16_t *pair = static_cast<const uint16_t *>(ptr);
    swprintf(subBlock, 128, L"\\StringFileInfo\\%04x%04x\\FileDescription",
             pair[0], pair[1]);
  }
  if (!pVerQuery(data.data(), subBlock, &ptr, &len) || len == 0 ||
      ptr == nullptr) {
    if (wcscmp(subBlock, L"\\StringFileInfo\\040904b0\\FileDescription") != 0) {
      if (!pVerQuery(data.data(), L"\\StringFileInfo\\040904b0\\FileDescription",
                     &ptr, &len) ||
          len == 0 || ptr == nullptr) {
        return "";
      }
    } else {
      return "";
    }
  }
  const wchar_t *raw = static_cast<const wchar_t *>(ptr);
  size_t actualLen = 0;
  while (actualLen < len && raw[actualLen] != L'\0') {
    ++actualLen;
  }
  return trimWhitespace(wideToUtf8(wstring(raw, actualLen)));
}

static bool isDisplayPlaying() {
  static HMODULE hPowr = LoadLibraryA("powrprof.dll");
  if (!hPowr)
    return false;
  using CallNtPowerFn = LONG(WINAPI *)(int, PVOID, ULONG, PVOID, ULONG);
  static auto pCallNtPower = reinterpret_cast<CallNtPowerFn>(
      GetProcAddress(hPowr, "CallNtPowerInformation"));
  if (!pCallNtPower)
    return false;
  constexpr int kSystemExecutionState = 16;
  ULONG state = 0;
  if (pCallNtPower(kSystemExecutionState, nullptr, 0, &state, sizeof(state)) !=
      0) {
    return false;
  }
  return (state & ES_DISPLAY_REQUIRED) != 0;
}

static bool isUserPresentNow() {
  constexpr DWORD kAwayMs = 2 * 60 * 1000; // 2 minutes without input
  LASTINPUTINFO lii{};
  lii.cbSize = sizeof(LASTINPUTINFO);
  DWORD idleMs = 0;
  if (GetLastInputInfo(&lii)) {
    idleMs = GetTickCount() - lii.dwTime;
  }
  return (idleMs < kAwayMs) || isDisplayPlaying();
}

static bool isShellSurfaceExe(const string &exeLower, HWND hwnd) {
  static const unordered_set<string> kShellSurfaces = {
      "lockapp.exe",
      "logonui.exe",
      "searchhost.exe",
      "searchapp.exe",
      "startmenuexperiencehost.exe",
      "shellexperiencehost.exe",
      "textinputhost.exe",
      "screenclippinghost.exe",
  };
  if (kShellSurfaces.find(exeLower) != kShellSurfaces.end())
    return true;
  if (exeLower == "explorer.exe") {
    wchar_t cls[128] = {0};
    int n = GetClassNameW(hwnd, cls, 128);
    if (n <= 0)
      return true;
    wstring wcls(cls, n);
    // Only count explorer.exe when browsing folders (CabinetWClass/ExploreWClass).
    return (wcls != L"CabinetWClass" && wcls != L"ExploreWClass");
  }
  return false;
}

#if defined(_WIN64)
#pragma pack(push, 8)
struct NtSpiHead {
  uint32_t NextEntryOffset;
  uint32_t NumberOfThreads;
  int64_t WorkingSetPrivateSize;
  uint32_t HardFaultCount;
  uint32_t NumberOfThreadsHighWatermark;
  uint64_t CycleTime;
  int64_t CreateTime;
  int64_t UserTime;
  int64_t KernelTime;
  uint16_t ImageNameLength;
  uint16_t ImageNameMaxLength;
  uint32_t Pad1;
  const wchar_t *ImageNameBuffer;
  int32_t BasePriority;
  uint32_t Pad2;
  uintptr_t UniqueProcessId;
  uintptr_t InheritedFromUniqueProcessId;
};
#pragma pack(pop)
static_assert(offsetof(NtSpiHead, ImageNameLength) == 56,
              "NtSpiHead ImageName offset mismatch");
static_assert(offsetof(NtSpiHead, UniqueProcessId) == 80,
              "NtSpiHead UniqueProcessId offset mismatch");
#endif

static BOOL CALLBACK enumChromeWindowsProc(HWND hwnd, LPARAM lParam) {
  if (!IsWindowVisible(hwnd))
    return TRUE;

  int textLen = GetWindowTextLengthW(hwnd);
  if (textLen <= 0)
    return TRUE;

  DWORD pid = 0;
  GetWindowThreadProcessId(hwnd, &pid);
  if (pid == 0)
    return TRUE;

  auto *ctx = reinterpret_cast<ChromeEnumContext *>(lParam);
  auto it = ctx->processes->find(pid);
  if (it == ctx->processes->end() || it->second.exeLower != "chrome.exe")
    return TRUE;

  wstring wbuf(static_cast<size_t>(textLen) + 1, L'\0');
  int copied = GetWindowTextW(hwnd, &wbuf[0], textLen + 1);
  if (copied <= 0)
    return TRUE;
  wbuf.resize(static_cast<size_t>(copied));

  string title = stripChromeSuffix(wideToUtf8(wbuf));
  if (!title.empty()) {
    (*ctx->chromeWindows)[reinterpret_cast<uintptr_t>(hwnd)] = move(title);
  }
  return TRUE;
}

class ProcessScanner {
public:
  static DWORD findRootPID(DWORD pid,
                           const unordered_map<DWORD, TrackedProcess> &procs) {
    unordered_set<DWORD> visited;
    DWORD current = pid;
    while (visited.insert(current).second) {
      auto it = procs.find(current);
      if (it == procs.end())
        return current;

      DWORD parentPID = it->second.parentPID;
      if (parentPID == current)
        return current;

      auto parentIt = procs.find(parentPID);
      if (parentIt == procs.end())
        return current;

      // Guard against PID reuse where the apparent parent is newer than child.
      if (it->second.hasCreationTime && parentIt->second.hasCreationTime &&
          CompareFileTime(&parentIt->second.creationTime,
                          &it->second.creationTime) > 0) {
        return current;
      }

      current = parentPID;
    }
    return current;
  }

  static bool isSameProcessInstance(const TrackedProcess &prev,
                                    const TrackedProcess &curr) {
    if (prev.exeLower != curr.exeLower)
      return false;
    if (prev.hasCreationTime && curr.hasCreationTime) {
      return CompareFileTime(&prev.creationTime, &curr.creationTime) == 0;
    }
    return prev.parentPID == curr.parentPID;
  }

  static ScanSnapshot scan(const IgnoreListManager &ignoreMgr, Logger &logger) {
    ScanSnapshot snapshot;
    bool scannedViaNt = false;

#if defined(_WIN64)
    static HMODULE hNtdll = GetModuleHandleA("ntdll.dll");
    using NtQuerySysFn = LONG(WINAPI *)(ULONG, PVOID, ULONG, PULONG);
    static auto pNtQuerySys = hNtdll
                                  ? reinterpret_cast<NtQuerySysFn>(
                                        GetProcAddress(hNtdll, "NtQuerySystemInformation"))
                                  : nullptr;
    if (pNtQuerySys != nullptr) {
      constexpr ULONG kSystemProcessInformation = 5;
      constexpr LONG kStatusInfoLengthMismatch = static_cast<LONG>(0xC0000004L);
      static vector<uint64_t> ntBuf(64 * 1024);

      LONG status = 0;
      ULONG needed = 0;
      while (true) {
        ULONG bytes = static_cast<ULONG>(ntBuf.size() * sizeof(uint64_t));
        status = pNtQuerySys(kSystemProcessInformation, ntBuf.data(), bytes,
                             &needed);
        if (status == kStatusInfoLengthMismatch) {
          ntBuf.resize((static_cast<size_t>(needed) + 64 * 1024 + 7) / 8);
          continue;
        }
        break;
      }

      if (status >= 0) {
        const uint8_t *base = reinterpret_cast<const uint8_t *>(ntBuf.data());
        size_t maxBytes = ntBuf.size() * sizeof(uint64_t);
        size_t off = 0;
        while (off + sizeof(NtSpiHead) <= maxBytes) {
          const auto *e = reinterpret_cast<const NtSpiHead *>(base + off);
          DWORD pid = static_cast<DWORD>(e->UniqueProcessId);
          if (pid != 0) {
            string exeName;
            if (e->ImageNameBuffer != nullptr && e->ImageNameLength > 0) {
              wstring wimg(e->ImageNameBuffer, e->ImageNameLength / 2);
              exeName = wideToUtf8(wimg);
            } else if (pid == 4) {
              exeName = "System";
            }

            if (!exeName.empty()) {
              string exeLower = toLowerAscii(exeName);
              if (!ignoreMgr.isIgnored(exeLower)) {
                TrackedProcess proc;
                proc.pid = pid;
                proc.parentPID =
                    static_cast<DWORD>(e->InheritedFromUniqueProcessId);
                proc.exeName = exeName;
                proc.exeLower = exeLower;
                if (e->CreateTime > 0) {
                  uint64_t ct = static_cast<uint64_t>(e->CreateTime);
                  proc.creationTime.dwLowDateTime =
                      static_cast<DWORD>(ct & 0xFFFFFFFFULL);
                  proc.creationTime.dwHighDateTime =
                      static_cast<DWORD>((ct >> 32) & 0xFFFFFFFFULL);
                  proc.hasCreationTime = true;
                }
                snapshot.processes[proc.pid] = move(proc);
              }
            }
          }
          if (e->NextEntryOffset == 0)
            break;
          off += e->NextEntryOffset;
        }
        scannedViaNt = true;
      }
    }
#endif

    if (!scannedViaNt) {
      HANDLE hSnap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
      if (hSnap == INVALID_HANDLE_VALUE) {
        logger.error("CreateToolhelp32Snapshot failed with error " +
                     to_string(GetLastError()));
        return snapshot;
      }

      PROCESSENTRY32 pe{};
      pe.dwSize = sizeof(PROCESSENTRY32);

      if (!Process32First(hSnap, &pe)) {
        DWORD err = GetLastError();
        CloseHandle(hSnap);
        if (err != ERROR_NO_MORE_FILES) {
          logger.error("Process32First failed with error " + to_string(err));
          return snapshot;
        }
        snapshot.ok = true;
        return snapshot;
      }

      do {
        if (pe.th32ProcessID == 0)
          continue; // Skip System Idle Process

        string exeName(pe.szExeFile);
        string exeLower = toLowerAscii(exeName);
        if (ignoreMgr.isIgnored(exeLower))
          continue;

        TrackedProcess proc;
        proc.pid = pe.th32ProcessID;
        proc.parentPID = pe.th32ParentProcessID;
        proc.exeName = exeName;
        proc.exeLower = exeLower;

        HANDLE hProcess = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE,
                                      pe.th32ProcessID);
        if (hProcess != nullptr) {
          FILETIME creationTime{}, exitTime{}, kernelTime{}, userTime{};
          if (GetProcessTimes(hProcess, &creationTime, &exitTime, &kernelTime,
                              &userTime)) {
            proc.creationTime = creationTime;
            proc.hasCreationTime = true;
          }
          CloseHandle(hProcess);
        }

        snapshot.processes[proc.pid] = move(proc);
      } while (Process32Next(hSnap, &pe));

      CloseHandle(hSnap);
    }

    // Group processes into process trees and merge trees of the same app.
    for (auto &entry : snapshot.processes) {
      DWORD rootPID = findRootPID(entry.first, snapshot.processes);
      const TrackedProcess &rootProc = snapshot.processes.at(rootPID);
      entry.second.appName = rootProc.exeName;
      entry.second.appKey = rootProc.exeLower;

      auto &appSummary = snapshot.applications[entry.second.appKey];
      if (appSummary.appKey.empty()) {
        appSummary.appName = entry.second.appName;
        appSummary.appKey = entry.second.appKey;
      }
      appSummary.pids.push_back(entry.first);
    }

    ChromeEnumContext enumCtx{&snapshot.processes, &snapshot.chromeWindows};
    EnumWindows(enumChromeWindowsProc, reinterpret_cast<LPARAM>(&enumCtx));
    HWND fg = GetForegroundWindow();
    if (fg != nullptr) {
      snapshot.foregroundHwnd = reinterpret_cast<uintptr_t>(fg);
    }

    snapshot.userPresent = isUserPresentNow();
    if (snapshot.userPresent && fg != nullptr) {
      HWND rootOwner = GetAncestor(fg, GA_ROOTOWNER);
      HWND targetHwnd = (rootOwner != nullptr) ? rootOwner : fg;
      DWORD fgPid = 0;
      GetWindowThreadProcessId(targetHwnd, &fgPid);
      if (fgPid != 0 && fgPid != GetCurrentProcessId()) {
        auto procIt = snapshot.processes.find(fgPid);
        if (procIt != snapshot.processes.end() &&
            !isShellSurfaceExe(procIt->second.appKey, targetHwnd)) {
          snapshot.foregroundAppKey = procIt->second.appKey;
          snapshot.foregroundAppName = procIt->second.appName;
        }
      }
    }

    snapshot.ok = true;
    return snapshot;
  }
};

// ---------------------------------------------------------------------------
// SQLite RAII Helper & Database Manager
// ---------------------------------------------------------------------------

struct StmtGuard {
  sqlite3_stmt *stmt = nullptr;
  ~StmtGuard() {
    if (stmt)
      sqlite3_finalize(stmt);
  }
};

struct ActiveAppSession {
  string appName;
  string appKey;
  time_t startTime = 0;
  int processCount = 0;
};

class DatabaseManager {
public:
  DatabaseManager(string dbPath, Logger &logger)
      : dbPath_(move(dbPath)), logger_(logger) {}

  ~DatabaseManager() { close(); }

  bool openAndInitialize() {
    if (sqlite3_open(dbPath_.c_str(), &db_) != SQLITE_OK) {
      string err = db_ ? sqlite3_errmsg(db_) : "unknown error";
      logger_.error("Failed to open database '" + dbPath_ + "': " + err);
      close();
      return false;
    }

    sqlite3_busy_timeout(db_, 3000);

    // WAL allows concurrent reads (Electron UI) and heartbeat writes.
    execSQL("PRAGMA journal_mode=WAL;");
    execSQL("PRAGMA synchronous=NORMAL;");

    const char *schemaSQL = R"(
      CREATE TABLE IF NOT EXISTS tracker_state (
        id INTEGER PRIMARY KEY CHECK(id = 1),
        last_active_time INTEGER NOT NULL
      );

      INSERT OR IGNORE INTO tracker_state (id, last_active_time)
      VALUES (1, 0);

      CREATE TABLE IF NOT EXISTS usage_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        app_name TEXT NOT NULL,
        process_id INTEGER NOT NULL,
        start_time INTEGER NOT NULL,
        end_time INTEGER,
        duration INTEGER,
        is_active INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS app_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        app_name TEXT NOT NULL,
        app_key TEXT NOT NULL,
        start_time INTEGER NOT NULL,
        end_time INTEGER,
        duration INTEGER,
        is_active INTEGER NOT NULL DEFAULT 1,
        process_count INTEGER NOT NULL DEFAULT 1
      );

      CREATE INDEX IF NOT EXISTS idx_usage_sessions_active
        ON usage_sessions(is_active);
      CREATE INDEX IF NOT EXISTS idx_usage_sessions_pid_active
        ON usage_sessions(process_id, is_active);
      CREATE INDEX IF NOT EXISTS idx_usage_sessions_app_time
        ON usage_sessions(app_name, start_time, end_time);

      CREATE INDEX IF NOT EXISTS idx_app_sessions_active
        ON app_sessions(is_active);
      CREATE INDEX IF NOT EXISTS idx_app_sessions_key_active
        ON app_sessions(app_key, is_active);
      CREATE INDEX IF NOT EXISTS idx_app_sessions_time
        ON app_sessions(app_name, start_time, end_time);

      CREATE TABLE IF NOT EXISTS chrome_tabs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hwnd INTEGER NOT NULL,
        title TEXT NOT NULL,
        is_focused INTEGER NOT NULL DEFAULT 0,
        start_time INTEGER NOT NULL,
        end_time INTEGER,
        duration INTEGER,
        is_active INTEGER NOT NULL DEFAULT 1
      );

      CREATE INDEX IF NOT EXISTS idx_chrome_tabs_active
        ON chrome_tabs(is_active);
      CREATE INDEX IF NOT EXISTS idx_chrome_tabs_hwnd_active
        ON chrome_tabs(hwnd, is_active);
      CREATE INDEX IF NOT EXISTS idx_chrome_tabs_time
        ON chrome_tabs(start_time, end_time);

      CREATE TABLE IF NOT EXISTS app_metadata (
        app_key TEXT PRIMARY KEY,
        display_name TEXT NOT NULL,
        exe_path TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS focus_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        app_name TEXT NOT NULL,
        app_key TEXT NOT NULL,
        start_time INTEGER NOT NULL,
        end_time INTEGER,
        duration INTEGER,
        is_active INTEGER NOT NULL DEFAULT 1
      );

      CREATE INDEX IF NOT EXISTS idx_focus_sessions_active
        ON focus_sessions(is_active);
      CREATE INDEX IF NOT EXISTS idx_focus_sessions_time
        ON focus_sessions(app_key, start_time, end_time);
    )";

    if (!execSQL(schemaSQL)) {
      return false;
    }

    logger_.info("Database connected and initialized: " + dbPath_);
    return true;
  }

  void checkpointWal(const char *mode = "PASSIVE") {
    if (!db_)
      return;
    string sql = string("PRAGMA wal_checkpoint(") + mode + ");";
    execSQL(sql);
  }

  void close() {
    if (db_) {
      checkpointWal("TRUNCATE");
      sqlite3_close(db_);
      db_ = nullptr;
    }
  }

  bool recoverPreviousSessions() {
    if (!beginTransaction())
      return false;

    // Close any orphaned active sessions from a previous crash/forced kill.
    // If last_active_time is 0 or older than start_time, clamp end_time to
    // start_time (duration = 0) so no stale active sessions remain open.
    const char *recoverUsageSQL = R"(
      UPDATE usage_sessions
      SET
        end_time = MAX(
          start_time,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0)
        ),
        duration = MAX(
          0,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0) - start_time
        ),
        is_active = 0
      WHERE is_active = 1;
    )";

    const char *recoverAppSQL = R"(
      UPDATE app_sessions
      SET
        end_time = MAX(
          start_time,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0)
        ),
        duration = MAX(
          0,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0) - start_time
        ),
        is_active = 0
      WHERE is_active = 1;
    )";

    const char *recoverChromeSQL = R"(
      UPDATE chrome_tabs
      SET
        end_time = MAX(
          start_time,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0)
        ),
        duration = MAX(
          0,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0) - start_time
        ),
        is_active = 0
      WHERE is_active = 1;
    )";

    const char *recoverFocusSQL = R"(
      UPDATE focus_sessions
      SET
        end_time = MAX(
          start_time,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0)
        ),
        duration = MAX(
          0,
          COALESCE((SELECT last_active_time FROM tracker_state WHERE id = 1), 0) - start_time
        ),
        is_active = 0
      WHERE is_active = 1;
    )";

    if (!execSQL(recoverUsageSQL)) {
      rollbackTransaction();
      return false;
    }
    int recoveredUsage = sqlite3_changes(db_);

    if (!execSQL(recoverAppSQL)) {
      rollbackTransaction();
      return false;
    }
    int recoveredApps = sqlite3_changes(db_);

    if (!execSQL(recoverChromeSQL)) {
      rollbackTransaction();
      return false;
    }
    int recoveredChrome = sqlite3_changes(db_);

    if (!execSQL(recoverFocusSQL)) {
      rollbackTransaction();
      return false;
    }
    int recoveredFocus = sqlite3_changes(db_);

    if (!commitTransaction()) {
      rollbackTransaction();
      return false;
    }

    if (recoveredUsage > 0 || recoveredApps > 0 || recoveredChrome > 0 ||
        recoveredFocus > 0) {
      logger_.info("Recovered sessions -> process: " +
                   to_string(recoveredUsage) +
                   ", app: " + to_string(recoveredApps) +
                   ", chrome_tabs: " + to_string(recoveredChrome) +
                   ", focus: " + to_string(recoveredFocus));
    }
    return true;
  }

  bool finalizeAllActiveSessions(
      unordered_map<string, ActiveAppSession> &activeApps,
      time_t endTimeOverride = 0) {
    time_t now = (endTimeOverride > 0) ? endTimeOverride : time(nullptr);
    if (!beginTransaction())
      return false;

    const char *closeUsageSQL = R"(
      UPDATE usage_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1;
    )";

    const char *closeAppSQL = R"(
      UPDATE app_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1;
    )";

    const char *closeChromeSQL = R"(
      UPDATE chrome_tabs
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1;
    )";

    const char *closeFocusSQL = R"(
      UPDATE focus_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1;
    )";

    if (!runCloseAllStmt(closeUsageSQL, now) ||
        !runCloseAllStmt(closeAppSQL, now) ||
        !runCloseAllStmt(closeChromeSQL, now) ||
        !runCloseAllStmt(closeFocusSQL, now)) {
      rollbackTransaction();
      return false;
    }

    if (!commitTransaction()) {
      rollbackTransaction();
      return false;
    }

    for (const auto &kv : activeApps) {
      time_t dur = (now > kv.second.startTime) ? (now - kv.second.startTime) : 0;
      logger_.emitEvent("session_closed",
                        "\"app\":\"" + jsonEscape(kv.second.appName) +
                            "\",\"appKey\":\"" + jsonEscape(kv.second.appKey) +
                            "\",\"endTime\":" + to_string(now) +
                            ",\"duration\":" + to_string(dur));
    }
    activeApps.clear();
    logger_.info("Finalized all active sessions on shutdown.");
    return true;
  }

  // Ensures no active sessions remain for apps currently in the ignore list.
  bool closeIgnoredActiveSessions(
      const unordered_set<string> &ignoredApps,
      unordered_map<string, ActiveAppSession> &activeApps) {
    if (ignoredApps.empty())
      return true;

    time_t now = time(nullptr);
    if (!beginTransaction())
      return false;

    const char *closeUsageByNameSQL = R"(
      UPDATE usage_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1 AND LOWER(app_name) = ?;
    )";

    const char *closeAppByKeySQL = R"(
      UPDATE app_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1 AND app_key = ?;
    )";

    const char *closeFocusByKeySQL = R"(
      UPDATE focus_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1 AND app_key = ?;
    )";

    StmtGuard usageStmt, appStmt, focusStmt;
    if (sqlite3_prepare_v2(db_, closeUsageByNameSQL, -1, &usageStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, closeAppByKeySQL, -1, &appStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, closeFocusByKeySQL, -1, &focusStmt.stmt,
                           nullptr) != SQLITE_OK) {
      logger_.error("Failed to prepare ignore reconciliation statements: " +
                    string(sqlite3_errmsg(db_)));
      rollbackTransaction();
      return false;
    }

    for (const string &ignoredKey : ignoredApps) {
      sqlite3_bind_int64(usageStmt.stmt, 1, now);
      sqlite3_bind_int64(usageStmt.stmt, 2, now);
      sqlite3_bind_text(usageStmt.stmt, 3, ignoredKey.c_str(), -1,
                        SQLITE_TRANSIENT);
      if (sqlite3_step(usageStmt.stmt) != SQLITE_DONE) {
        logger_.error("Failed closing ignored usage_sessions: " +
                      string(sqlite3_errmsg(db_)));
        rollbackTransaction();
        return false;
      }
      sqlite3_reset(usageStmt.stmt);
      sqlite3_clear_bindings(usageStmt.stmt);

      sqlite3_bind_int64(appStmt.stmt, 1, now);
      sqlite3_bind_int64(appStmt.stmt, 2, now);
      sqlite3_bind_text(appStmt.stmt, 3, ignoredKey.c_str(), -1,
                        SQLITE_TRANSIENT);
      if (sqlite3_step(appStmt.stmt) != SQLITE_DONE) {
        logger_.error("Failed closing ignored app_sessions: " +
                      string(sqlite3_errmsg(db_)));
        rollbackTransaction();
        return false;
      }
      sqlite3_reset(appStmt.stmt);
      sqlite3_clear_bindings(appStmt.stmt);

      sqlite3_bind_int64(focusStmt.stmt, 1, now);
      sqlite3_bind_int64(focusStmt.stmt, 2, now);
      sqlite3_bind_text(focusStmt.stmt, 3, ignoredKey.c_str(), -1,
                        SQLITE_TRANSIENT);
      if (sqlite3_step(focusStmt.stmt) != SQLITE_DONE) {
        logger_.error("Failed closing ignored focus_sessions: " +
                      string(sqlite3_errmsg(db_)));
        rollbackTransaction();
        return false;
      }
      sqlite3_reset(focusStmt.stmt);
      sqlite3_clear_bindings(focusStmt.stmt);
    }

    if (!commitTransaction()) {
      rollbackTransaction();
      return false;
    }

    for (const string &ignoredKey : ignoredApps) {
      auto it = activeApps.find(ignoredKey);
      if (it != activeApps.end()) {
        time_t dur =
            (now > it->second.startTime) ? (now - it->second.startTime) : 0;
        logger_.emitEvent("session_closed",
                          "\"app\":\"" + jsonEscape(it->second.appName) +
                              "\",\"appKey\":\"" + jsonEscape(ignoredKey) +
                              "\",\"endTime\":" + to_string(now) +
                              ",\"duration\":" + to_string(dur));
        activeApps.erase(it);
      }
    }
    return true;
  }

  // Reconciles per-process sessions (usage_sessions) and logical
  // application-level sessions (app_sessions) atomically in one transaction.
  bool reconcileScan(const ScanSnapshot &snapshot,
                     unordered_map<DWORD, TrackedProcess> &prevProcesses,
                     unordered_map<string, ActiveAppSession> &activeApps,
                     unordered_map<uintptr_t, string> &prevChromeTabs,
                     unordered_map<string, AppMetadataEntry> &appMetaCache,
                     string &prevFocusAppKey) {
    time_t now = time(nullptr);

    // Resolve friendly display name & exe path once per newly discovered app
    vector<AppMetadataEntry> newlyResolvedMeta;
    for (const auto &appEntry : snapshot.applications) {
      const string &appKey = appEntry.first;
      auto metaIt = appMetaCache.find(appKey);
      if (metaIt == appMetaCache.end() || metaIt->second.exePath.empty()) {
        string foundPath;
        for (DWORD pid : appEntry.second.pids) {
          auto pIt = snapshot.processes.find(pid);
          if (pIt != snapshot.processes.end() && pIt->second.exeLower == appKey) {
            foundPath = queryExePathByPid(pid);
            if (!foundPath.empty())
              break;
          }
        }
        if (foundPath.empty()) {
          for (DWORD pid : appEntry.second.pids) {
            foundPath = queryExePathByPid(pid);
            if (!foundPath.empty())
              break;
          }
        }
        if (!foundPath.empty() || metaIt == appMetaCache.end()) {
          string friendly = foundPath.empty()
                                ? stripExeSuffix(appEntry.second.appName)
                                : queryFileDescriptionUtf8(foundPath);
          if (friendly.empty()) {
            friendly = stripExeSuffix(appEntry.second.appName);
          }
          AppMetadataEntry entry{appKey, friendly, foundPath};
          appMetaCache[appKey] = entry;
          newlyResolvedMeta.push_back(move(entry));
        }
      }
    }

    if (!beginTransaction())
      return false;

    const char *insertProcSQL = R"(
      INSERT INTO usage_sessions (app_name, process_id, start_time, is_active)
      VALUES (?, ?, ?, 1);
    )";
    const char *closeProcSQL = R"(
      UPDATE usage_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE process_id = ? AND is_active = 1;
    )";

    const char *insertAppSQL = R"(
      INSERT INTO app_sessions
        (app_name, app_key, start_time, is_active, process_count)
      VALUES (?, ?, ?, 1, ?);
    )";
    const char *updateAppCountSQL = R"(
      UPDATE app_sessions
      SET process_count = ?
      WHERE app_key = ? AND is_active = 1;
    )";
    const char *closeAppSQL = R"(
      UPDATE app_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE app_key = ? AND is_active = 1;
    )";

    const char *insertChromeSQL = R"(
      INSERT INTO chrome_tabs (hwnd, title, is_focused, start_time, is_active)
      VALUES (?, ?, ?, ?, 1);
    )";
    const char *closeChromeSQL = R"(
      UPDATE chrome_tabs
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE hwnd = ? AND is_active = 1;
    )";

    const char *upsertMetaSQL = R"(
      INSERT OR REPLACE INTO app_metadata
        (app_key, display_name, exe_path, updated_at)
      VALUES (?, ?, ?, ?);
    )";
    const char *insertFocusSQL = R"(
      INSERT INTO focus_sessions (app_name, app_key, start_time, is_active)
      VALUES (?, ?, ?, 1);
    )";
    const char *closeFocusSQL = R"(
      UPDATE focus_sessions
      SET end_time = MAX(start_time, ?),
          duration = MAX(0, ? - start_time),
          is_active = 0
      WHERE is_active = 1;
    )";

    StmtGuard insertProcStmt, closeProcStmt;
    StmtGuard insertAppStmt, updateAppCountStmt, closeAppStmt;
    StmtGuard insertChromeStmt, closeChromeStmt;
    StmtGuard upsertMetaStmt, insertFocusStmt, closeFocusStmt;

    if (sqlite3_prepare_v2(db_, insertProcSQL, -1, &insertProcStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, closeProcSQL, -1, &closeProcStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, insertAppSQL, -1, &insertAppStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, updateAppCountSQL, -1,
                           &updateAppCountStmt.stmt, nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, closeAppSQL, -1, &closeAppStmt.stmt, nullptr) !=
            SQLITE_OK ||
        sqlite3_prepare_v2(db_, insertChromeSQL, -1, &insertChromeStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, closeChromeSQL, -1, &closeChromeStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, upsertMetaSQL, -1, &upsertMetaStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, insertFocusSQL, -1, &insertFocusStmt.stmt,
                           nullptr) != SQLITE_OK ||
        sqlite3_prepare_v2(db_, closeFocusSQL, -1, &closeFocusStmt.stmt,
                           nullptr) != SQLITE_OK) {
      logger_.error("Failed to prepare reconcile statements: " +
                    string(sqlite3_errmsg(db_)));
      rollbackTransaction();
      return false;
    }

    // 1. Close exited processes
    for (const auto &prevEntry : prevProcesses) {
      DWORD pid = prevEntry.first;
      if (snapshot.processes.find(pid) == snapshot.processes.end()) {
        if (!execCloseProc(closeProcStmt.stmt, pid, now)) {
          rollbackTransaction();
          return false;
        }
      }
    }

    // 2. Insert new processes and handle PID reuse
    for (const auto &currEntry : snapshot.processes) {
      DWORD pid = currEntry.first;
      const TrackedProcess &curr = currEntry.second;
      auto prevIt = prevProcesses.find(pid);

      if (prevIt == prevProcesses.end()) {
        if (!execInsertProc(insertProcStmt.stmt, curr.appName, pid, now)) {
          rollbackTransaction();
          return false;
        }
      } else if (!ProcessScanner::isSameProcessInstance(prevIt->second, curr)) {
        // PID was reused by a new process instance: verify grouping change
        // (handled below by app_sessions diff) and rotate the PID session.
        logger_.info("PID reuse detected for PID " + to_string(pid) + ": " +
                     prevIt->second.appKey + " -> " + curr.appKey);
        if (!execCloseProc(closeProcStmt.stmt, pid, now) ||
            !execInsertProc(insertProcStmt.stmt, curr.appName, pid, now)) {
          rollbackTransaction();
          return false;
        }
      }
    }

    // 3. Close application sessions whose last process exited
    vector<ActiveAppSession> closedEvents;
    for (const auto &activeEntry : activeApps) {
      const string &appKey = activeEntry.first;
      if (snapshot.applications.find(appKey) == snapshot.applications.end()) {
        if (!execCloseApp(closeAppStmt.stmt, appKey, now)) {
          rollbackTransaction();
          return false;
        }
        closedEvents.push_back(activeEntry.second);
      }
    }

    // 4. Open newly started application sessions or update process counts
    vector<ActiveAppSession> openedEvents;
    for (const auto &appEntry : snapshot.applications) {
      const string &appKey = appEntry.first;
      const AppGroupSummary &summary = appEntry.second;
      int procCount = static_cast<int>(summary.pids.size());

      auto activeIt = activeApps.find(appKey);
      if (activeIt == activeApps.end()) {
        if (!execInsertApp(insertAppStmt.stmt, summary.appName, appKey, now,
                           procCount)) {
          rollbackTransaction();
          return false;
        }
        openedEvents.push_back({summary.appName, appKey, now, procCount});
      } else if (activeIt->second.processCount != procCount) {
        if (!execUpdateAppCount(updateAppCountStmt.stmt, appKey, procCount)) {
          rollbackTransaction();
          return false;
        }
      }
    }

    // 5. Reconcile Chrome window/tab titles
    bool chromeChanged = false;
    for (const auto &prevTab : prevChromeTabs) {
      uintptr_t hwnd = prevTab.first;
      auto currIt = snapshot.chromeWindows.find(hwnd);
      if (currIt == snapshot.chromeWindows.end() ||
          currIt->second != prevTab.second) {
        if (!execCloseChromeTab(closeChromeStmt.stmt, hwnd, now)) {
          rollbackTransaction();
          return false;
        }
        chromeChanged = true;
      }
    }

    for (const auto &currTab : snapshot.chromeWindows) {
      uintptr_t hwnd = currTab.first;
      auto prevIt = prevChromeTabs.find(hwnd);
      if (prevIt == prevChromeTabs.end() || prevIt->second != currTab.second) {
        int focused = (snapshot.foregroundHwnd == hwnd) ? 1 : 0;
        if (!execInsertChromeTab(insertChromeStmt.stmt, hwnd, currTab.second,
                                 focused, now)) {
          rollbackTransaction();
          return false;
        }
        chromeChanged = true;
      }
    }

    // 6. Persist newly resolved software metadata (display name & exe path)
    for (const auto &meta : newlyResolvedMeta) {
      sqlite3_bind_text(upsertMetaStmt.stmt, 1, meta.appKey.c_str(), -1,
                        SQLITE_TRANSIENT);
      sqlite3_bind_text(upsertMetaStmt.stmt, 2, meta.displayName.c_str(), -1,
                        SQLITE_TRANSIENT);
      sqlite3_bind_text(upsertMetaStmt.stmt, 3, meta.exePath.c_str(), -1,
                        SQLITE_TRANSIENT);
      sqlite3_bind_int64(upsertMetaStmt.stmt, 4, static_cast<sqlite3_int64>(now));
      if (sqlite3_step(upsertMetaStmt.stmt) != SQLITE_DONE) {
        logger_.error("Failed upserting app_metadata: " +
                      string(sqlite3_errmsg(db_)));
        rollbackTransaction();
        return false;
      }
      sqlite3_reset(upsertMetaStmt.stmt);
      sqlite3_clear_bindings(upsertMetaStmt.stmt);
    }

    // 7. Track active foreground focus sessions (paused when AFK unless playing video)
    string nextFocusKey =
        snapshot.userPresent ? snapshot.foregroundAppKey : "";
    bool focusChanged = (nextFocusKey != prevFocusAppKey);
    if (focusChanged) {
      if (!prevFocusAppKey.empty()) {
        sqlite3_bind_int64(closeFocusStmt.stmt, 1, static_cast<sqlite3_int64>(now));
        sqlite3_bind_int64(closeFocusStmt.stmt, 2, static_cast<sqlite3_int64>(now));
        if (sqlite3_step(closeFocusStmt.stmt) != SQLITE_DONE) {
          logger_.error("Failed closing focus_sessions: " +
                        string(sqlite3_errmsg(db_)));
          rollbackTransaction();
          return false;
        }
        sqlite3_reset(closeFocusStmt.stmt);
        sqlite3_clear_bindings(closeFocusStmt.stmt);
      }
      if (!nextFocusKey.empty()) {
        sqlite3_bind_text(insertFocusStmt.stmt, 1,
                          snapshot.foregroundAppName.c_str(), -1,
                          SQLITE_TRANSIENT);
        sqlite3_bind_text(insertFocusStmt.stmt, 2, nextFocusKey.c_str(), -1,
                          SQLITE_TRANSIENT);
        sqlite3_bind_int64(insertFocusStmt.stmt, 3, static_cast<sqlite3_int64>(now));
        if (sqlite3_step(insertFocusStmt.stmt) != SQLITE_DONE) {
          logger_.error("Failed inserting focus_sessions: " +
                        string(sqlite3_errmsg(db_)));
          rollbackTransaction();
          return false;
        }
        sqlite3_reset(insertFocusStmt.stmt);
        sqlite3_clear_bindings(insertFocusStmt.stmt);
      }
    }

    if (!commitTransaction()) {
      rollbackTransaction();
      return false;
    }

    prevFocusAppKey = nextFocusKey;

    // Commit succeeded: synchronize in-memory state and emit events.
    for (const auto &closed : closedEvents) {
      activeApps.erase(closed.appKey);
      time_t dur = (now > closed.startTime) ? (now - closed.startTime) : 0;
      logger_.emitEvent("session_closed",
                        "\"app\":\"" + jsonEscape(closed.appName) +
                            "\",\"appKey\":\"" + jsonEscape(closed.appKey) +
                            "\",\"endTime\":" + to_string(now) +
                            ",\"duration\":" + to_string(dur));
    }

    for (const auto &opened : openedEvents) {
      activeApps[opened.appKey] = opened;
      logger_.emitEvent("session_started",
                        "\"app\":\"" + jsonEscape(opened.appName) +
                            "\",\"appKey\":\"" + jsonEscape(opened.appKey) +
                            "\",\"startTime\":" + to_string(opened.startTime) +
                            ",\"processCount\":" +
                            to_string(opened.processCount));
    }

    for (const auto &appEntry : snapshot.applications) {
      auto it = activeApps.find(appEntry.first);
      if (it != activeApps.end()) {
        it->second.processCount = static_cast<int>(appEntry.second.pids.size());
      }
    }

    prevProcesses = snapshot.processes;
    prevChromeTabs = snapshot.chromeWindows;
    if (chromeChanged) {
      logger_.emitEvent("chrome_tab_changed",
                        "\"openWindows\":" + to_string(prevChromeTabs.size()));
    }
    return true;
  }

private:
  bool execSQL(const string &sql) {
    char *errMsg = nullptr;
    int rc = sqlite3_exec(db_, sql.c_str(), nullptr, nullptr, &errMsg);
    if (rc != SQLITE_OK) {
      string err = errMsg ? errMsg : sqlite3_errmsg(db_);
      logger_.error("SQLite exec failed: " + err);
      if (errMsg)
        sqlite3_free(errMsg);
      return false;
    }
    return true;
  }

  bool beginTransaction() { return execSQL("BEGIN IMMEDIATE;"); }
  bool commitTransaction() { return execSQL("COMMIT;"); }
  void rollbackTransaction() {
    char *errMsg = nullptr;
    if (sqlite3_exec(db_, "ROLLBACK;", nullptr, nullptr, &errMsg) !=
        SQLITE_OK) {
      if (errMsg)
        sqlite3_free(errMsg);
    }
  }

  bool runCloseAllStmt(const char *sql, time_t now) {
    StmtGuard guard;
    if (sqlite3_prepare_v2(db_, sql, -1, &guard.stmt, nullptr) != SQLITE_OK) {
      logger_.error("Prepare close-all failed: " + string(sqlite3_errmsg(db_)));
      return false;
    }
    sqlite3_bind_int64(guard.stmt, 1, now);
    sqlite3_bind_int64(guard.stmt, 2, now);
    if (sqlite3_step(guard.stmt) != SQLITE_DONE) {
      logger_.error("Step close-all failed: " + string(sqlite3_errmsg(db_)));
      return false;
    }
    return true;
  }

  bool execInsertProc(sqlite3_stmt *stmt, const string &appName, DWORD pid,
                      time_t startTime) {
    sqlite3_bind_text(stmt, 1, appName.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int64(stmt, 2, static_cast<sqlite3_int64>(pid));
    sqlite3_bind_int64(stmt, 3, static_cast<sqlite3_int64>(startTime));
    bool ok = (sqlite3_step(stmt) == SQLITE_DONE);
    if (!ok) {
      logger_.error("Insert usage_sessions failed: " +
                    string(sqlite3_errmsg(db_)));
    }
    sqlite3_reset(stmt);
    sqlite3_clear_bindings(stmt);
    return ok;
  }

  bool execCloseProc(sqlite3_stmt *stmt, DWORD pid, time_t endTime) {
    sqlite3_bind_int64(stmt, 1, static_cast<sqlite3_int64>(endTime));
    sqlite3_bind_int64(stmt, 2, static_cast<sqlite3_int64>(endTime));
    sqlite3_bind_int64(stmt, 3, static_cast<sqlite3_int64>(pid));
    bool ok = (sqlite3_step(stmt) == SQLITE_DONE);
    if (!ok) {
      logger_.error("Close usage_sessions failed: " +
                    string(sqlite3_errmsg(db_)));
    }
    sqlite3_reset(stmt);
    sqlite3_clear_bindings(stmt);
    return ok;
  }

  bool execInsertApp(sqlite3_stmt *stmt, const string &appName,
                     const string &appKey, time_t startTime, int procCount) {
    sqlite3_bind_text(stmt, 1, appName.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 2, appKey.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int64(stmt, 3, static_cast<sqlite3_int64>(startTime));
    sqlite3_bind_int(stmt, 4, procCount);
    bool ok = (sqlite3_step(stmt) == SQLITE_DONE);
    if (!ok) {
      logger_.error("Insert app_sessions failed: " +
                    string(sqlite3_errmsg(db_)));
    }
    sqlite3_reset(stmt);
    sqlite3_clear_bindings(stmt);
    return ok;
  }

  bool execUpdateAppCount(sqlite3_stmt *stmt, const string &appKey,
                          int procCount) {
    sqlite3_bind_int(stmt, 1, procCount);
    sqlite3_bind_text(stmt, 2, appKey.c_str(), -1, SQLITE_TRANSIENT);
    bool ok = (sqlite3_step(stmt) == SQLITE_DONE);
    if (!ok) {
      logger_.error("Update app_sessions count failed: " +
                    string(sqlite3_errmsg(db_)));
    }
    sqlite3_reset(stmt);
    sqlite3_clear_bindings(stmt);
    return ok;
  }

  bool execCloseApp(sqlite3_stmt *stmt, const string &appKey, time_t endTime) {
    sqlite3_bind_int64(stmt, 1, static_cast<sqlite3_int64>(endTime));
    sqlite3_bind_int64(stmt, 2, static_cast<sqlite3_int64>(endTime));
    sqlite3_bind_text(stmt, 3, appKey.c_str(), -1, SQLITE_TRANSIENT);
    bool ok = (sqlite3_step(stmt) == SQLITE_DONE);
    if (!ok) {
      logger_.error("Close app_sessions failed: " +
                    string(sqlite3_errmsg(db_)));
    }
    sqlite3_reset(stmt);
    sqlite3_clear_bindings(stmt);
    return ok;
  }

  bool execInsertChromeTab(sqlite3_stmt *stmt, uintptr_t hwnd,
                           const string &title, int isFocused,
                           time_t startTime) {
    sqlite3_bind_int64(stmt, 1, static_cast<sqlite3_int64>(hwnd));
    sqlite3_bind_text(stmt, 2, title.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(stmt, 3, isFocused);
    sqlite3_bind_int64(stmt, 4, static_cast<sqlite3_int64>(startTime));
    bool ok = (sqlite3_step(stmt) == SQLITE_DONE);
    if (!ok) {
      logger_.error("Insert chrome_tabs failed: " +
                    string(sqlite3_errmsg(db_)));
    }
    sqlite3_reset(stmt);
    sqlite3_clear_bindings(stmt);
    return ok;
  }

  bool execCloseChromeTab(sqlite3_stmt *stmt, uintptr_t hwnd, time_t endTime) {
    sqlite3_bind_int64(stmt, 1, static_cast<sqlite3_int64>(endTime));
    sqlite3_bind_int64(stmt, 2, static_cast<sqlite3_int64>(endTime));
    sqlite3_bind_int64(stmt, 3, static_cast<sqlite3_int64>(hwnd));
    bool ok = (sqlite3_step(stmt) == SQLITE_DONE);
    if (!ok) {
      logger_.error("Close chrome_tabs failed: " +
                    string(sqlite3_errmsg(db_)));
    }
    sqlite3_reset(stmt);
    sqlite3_clear_bindings(stmt);
    return ok;
  }

  string dbPath_;
  Logger &logger_;
  sqlite3 *db_ = nullptr;
};

// ---------------------------------------------------------------------------
// Crash-Rescue Heartbeat Thread
// ---------------------------------------------------------------------------

// Scoped StmtGuard ensures prepared statements finalize before sqlite3_close.
void runHeartbeatThread(const string &dbPath, atomic<bool> &running,
                        mutex &wakeMutex, condition_variable &wakeCV,
                        Logger &logger) {
  sqlite3 *timeDB = nullptr;
  if (sqlite3_open(dbPath.c_str(), &timeDB) != SQLITE_OK) {
    string err = timeDB ? sqlite3_errmsg(timeDB) : "unknown error";
    logger.error("Heartbeat DB connection failed: " + err);
    if (timeDB)
      sqlite3_close(timeDB);
    return;
  }
  sqlite3_busy_timeout(timeDB, 3000);

  {
    StmtGuard stmt;
    const char *query =
        "UPDATE tracker_state SET last_active_time = ? WHERE id = 1;";
    if (sqlite3_prepare_v2(timeDB, query, -1, &stmt.stmt, nullptr) !=
        SQLITE_OK) {
      logger.error("Heartbeat prepare failed: " +
                   string(sqlite3_errmsg(timeDB)));
      sqlite3_close(timeDB);
      return;
    }

    while (running.load()) {
      time_t now = time(nullptr);
      sqlite3_bind_int64(stmt.stmt, 1, static_cast<sqlite3_int64>(now));
      int rc = sqlite3_step(stmt.stmt);
      if (rc != SQLITE_DONE) {
        logger.warn("Heartbeat update failed: " +
                    string(sqlite3_errmsg(timeDB)));
      }
      sqlite3_reset(stmt.stmt);
      sqlite3_clear_bindings(stmt.stmt);

      unique_lock<mutex> lock(wakeMutex);
      wakeCV.wait_for(lock, chrono::seconds(1),
                      [&running]() { return !running.load(); });
    }
  }

  sqlite3_close(timeDB);
}

// ---------------------------------------------------------------------------
// Global Shutdown Signal Handling
// ---------------------------------------------------------------------------

atomic<bool> *g_runningPtr = nullptr;
condition_variable *g_wakeCVPtr = nullptr;

void triggerShutdown() {
  if (g_runningPtr)
    g_runningPtr->store(false);
  if (g_wakeCVPtr)
    g_wakeCVPtr->notify_all();
}

BOOL WINAPI consoleCtrlHandler(DWORD ctrlType) {
  switch (ctrlType) {
  case CTRL_C_EVENT:
  case CTRL_BREAK_EVENT:
  case CTRL_CLOSE_EVENT:
  case CTRL_LOGOFF_EVENT:
  case CTRL_SHUTDOWN_EVENT:
    triggerShutdown();
    return TRUE;
  default:
    return FALSE;
  }
}

void posixSignalHandler(int) { triggerShutdown(); }

// ---------------------------------------------------------------------------
// Tracker Engine
// ---------------------------------------------------------------------------

class TrackerEngine {
public:
  explicit TrackerEngine(TrackerConfig cfg)
      : cfg_(move(cfg)), logger_(cfg_.logPath), ignoreMgr_(cfg_.ignorePath),
        db_(cfg_.dbPath, logger_) {}

  int run() {
    if (!db_.openAndInitialize())
      return 1;

    if (!db_.recoverPreviousSessions()) {
      logger_.warn("Previous session recovery encountered an error.");
    }
    db_.checkpointWal("TRUNCATE");

    ignoreMgr_.reloadIfChanged(logger_);
    db_.closeIgnoredActiveSessions(ignoreMgr_.entries(), activeApps_);

    atomic<bool> running(true);
    mutex wakeMutex;
    condition_variable wakeCV;

    g_runningPtr = &running;
    g_wakeCVPtr = &wakeCV;
    SetConsoleCtrlHandler(consoleCtrlHandler, TRUE);
    signal(SIGINT, posixSignalHandler);
    signal(SIGTERM, posixSignalHandler);

    thread heartbeatThread(runHeartbeatThread, cref(cfg_.dbPath), ref(running),
                           ref(wakeMutex), ref(wakeCV), ref(logger_));

    thread stdinThread;
    if (cfg_.stdinControl) {
      stdinThread = thread([]() {
        string line;
        while (getline(cin, line)) {
          string cmd = toLowerAscii(trimWhitespace(line));
          if (cmd == "stop" || cmd == "quit" || cmd == "exit") {
            triggerShutdown();
            return;
          }
        }
        triggerShutdown(); // EOF on stdin
      });
    }

    logger_.emitEvent("started",
                      "\"dbPath\":\"" + jsonEscape(cfg_.dbPath) +
                          "\",\"ignorePath\":\"" + jsonEscape(cfg_.ignorePath) +
                          "\",\"logPath\":\"" + jsonEscape(cfg_.logPath) +
                          "\"");

    int scanCount = 0;
    time_t lastStatusEmit = 0;
    time_t lastScanWallTime = time(nullptr);
    const time_t sleepThresholdSec =
        max<time_t>(15, (cfg_.scanIntervalMs / 1000) * 10);

    while (running.load()) {
      time_t scanWallNow = time(nullptr);
      if (scanWallNow - lastScanWallTime > sleepThresholdSec) {
        logger_.info("System sleep/suspend detected (gap " +
                     to_string(scanWallNow - lastScanWallTime) +
                     "s). Closing pre-sleep sessions at " +
                     to_string(lastScanWallTime) + ".");
        db_.finalizeAllActiveSessions(activeApps_, lastScanWallTime);
        prevProcesses_.clear();
        prevChromeTabs_.clear();
        prevFocusAppKey_.clear();
      }
      lastScanWallTime = scanWallNow;

      if (ignoreMgr_.reloadIfChanged(logger_)) {
        db_.closeIgnoredActiveSessions(ignoreMgr_.entries(), activeApps_);
        if (ignoreMgr_.isIgnored(prevFocusAppKey_)) {
          prevFocusAppKey_.clear();
        }
      }

      ScanSnapshot snapshot = ProcessScanner::scan(ignoreMgr_, logger_);
      if (snapshot.ok) {
        db_.reconcileScan(snapshot, prevProcesses_, activeApps_,
                          prevChromeTabs_, appMetaCache_, prevFocusAppKey_);

        time_t now = time(nullptr);
        if (now - lastStatusEmit >= 5) {
          lastStatusEmit = now;
          logger_.emitEvent(
              "status",
              "\"activeApps\":" + to_string(activeApps_.size()) +
                  ",\"activeProcesses\":" + to_string(prevProcesses_.size()) +
                  ",\"timestamp\":" + to_string(now));
        }
      }

      ++scanCount;
      if (scanCount % 60 == 0) {
        db_.checkpointWal("PASSIVE");
      }
      if (cfg_.maxScans > 0 && scanCount >= cfg_.maxScans) {
        running.store(false);
        break;
      }

      unique_lock<mutex> lock(wakeMutex);
      wakeCV.wait_for(lock, chrono::milliseconds(cfg_.scanIntervalMs),
                      [&running]() { return !running.load(); });
    }

    // Clean shutdown
    running.store(false);
    wakeCV.notify_all();
    if (heartbeatThread.joinable())
      heartbeatThread.join();
    if (stdinThread.joinable()) {
      stdinThread.detach();
    }

    db_.finalizeAllActiveSessions(activeApps_);
    db_.close();

    SetConsoleCtrlHandler(consoleCtrlHandler, FALSE);
    g_runningPtr = nullptr;
    g_wakeCVPtr = nullptr;

    logger_.emitEvent("stopped", "\"timestamp\":" + to_string(time(nullptr)));
    return 0;
  }

private:
  TrackerConfig cfg_;
  Logger logger_;
  IgnoreListManager ignoreMgr_;
  DatabaseManager db_;
  unordered_map<DWORD, TrackedProcess> prevProcesses_;
  unordered_map<string, ActiveAppSession> activeApps_;
  unordered_map<uintptr_t, string> prevChromeTabs_;
  unordered_map<string, AppMetadataEntry> appMetaCache_;
  string prevFocusAppKey_;
};

} // namespace

int main(int argc, char *argv[]) {
  TrackerConfig cfg = parseConfig(argc, argv);
  TrackerEngine engine(move(cfg));
  return engine.run();
}
