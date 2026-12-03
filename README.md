<div align="center">

<img src="public/icon.png" alt="TraceTime Logo" width="96" height="96" />

# TraceTime

**Windows Application, Screen Time & Chrome Tab Tracker**

A lightweight C++ process-monitoring engine paired with an Electron + React + TypeScript desktop dashboard.

![Platform](https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D4?style=flat-square&logo=windows)
![Backend](https://img.shields.io/badge/Backend-C%2B%2B17%20%2B%20SQLite%20WAL-00599C?style=flat-square&logo=cplusplus)
![Frontend](https://img.shields.io/badge/Frontend-Electron%20%2B%20React%20%2B%20TS-47848F?style=flat-square&logo=electron)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
  - [1. Application-Level Session Tracking](#1-application-level-session-tracking)
  - [2. Real Wall-Clock Uptime (No Double-Counting)](#2-real-wall-clock-uptime-no-double-counting)
  - [3. Sleep & Suspend Protection](#3-sleep--suspend-protection)
  - [4. Crash Recovery & Graceful Shutdown](#4-crash-recovery--graceful-shutdown)
  - [5. Chrome Tab Tracking](#5-chrome-tab-tracking)
  - [6. Live Ignored-Process Filtering](#6-live-ignored-process-filtering)
  - [7. Dashboard Pages & Visualizations](#7-dashboard-pages--visualizations)
  - [8. System Tray, RAM-Saving Close & Auto-Start](#8-system-tray-ram-saving-close--auto-start)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
  - [Development Mode](#development-mode)
  - [Compiling the C++ Backend](#compiling-the-c-backend)
  - [Building the Windows Installer](#building-the-windows-installer)
- [CLI Flags (`tracker.exe`)](#cli-flags-trackerexe)
- [Project Structure](#project-structure)

---

## Overview

**TraceTime** continuously monitors running Windows applications in the background without inflated multi-process counts or wasted RAM:

- A native **C++17** service (`tracker.exe`) snapshots Windows processes every second, groups multi-process apps (like Chrome, VS Code, Electron, Spotify) into a single logical application session, tracks active Chrome window tabs, and writes atomically to **SQLite (WAL mode)**.
- An **Electron + React** desktop UI displays live usage, interactive charts, Chrome tab switches, and historical trends, and completely unloads its Chromium renderer when you click **X** so background tracking uses minimal RAM.

---

## Screenshots

### Demo
<video src="docs/demo.mp4" controls width="100%"></video>

> If your Markdown viewer does not render inline video, [open `docs/demo.mp4`](docs/demo.mp4).

### Overview
![TraceTime Overview](docs/screenshots/overview.png)

### Usage Pie
![TraceTime Usage Pie](docs/screenshots/usage-pie.jpg)

### Previous Days (Week-wise & Month-wise)
![TraceTime Previous Days](docs/screenshots/previous-days.jpg)

---

## Features

### 1. Application-Level Session Tracking
- Groups child and sibling processes into process trees via `findRootPID` (with cycle detection and `CompareFileTime` parent-age verification).
- Merges multiple trees belonging to the same application (e.g., 30+ `chrome.exe` or 20+ `Code.exe` processes) into **one logical session** in `app_sessions`.
- Tracks individual PID lifecycles separately in `usage_sessions`, detecting **PID reuse** via `GetProcessTimes` creation timestamps and normalized executable names.
- Still tracks elevated/protected processes even when `OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION)` is denied.

### 2. Real Wall-Clock Uptime (No Double-Counting)
- Running 5 apps concurrently for 10 minutes records **10 minutes** of **Total Time Opened Today** — never 50 minutes.
- Overlapping session intervals are merged (`mergeIntervalsSeconds`) both for today's live counter and for historical day/week/month totals.

### 3. Sleep & Suspend Protection
- Detects OS sleep/hibernation when wall-clock time jumps past `sleepThresholdSec` between scans.
- Automatically closes pre-sleep active sessions at the last awake timestamp (`lastScanWallTime`) and starts fresh sessions on wake so sleep hours are never counted as usage.

### 4. Crash Recovery & Graceful Shutdown
- A background heartbeat thread updates `tracker_state.last_active_time` every second.
- On startup after a crash, forced Task Manager kill, or power loss, orphaned `is_active = 1` sessions in `usage_sessions`, `app_sessions`, and `chrome_tabs` are recovered using `last_active_time` (clamped safely if `0` or stale).
- Supports clean shutdown via `SetConsoleCtrlHandler`, `SIGINT`/`SIGTERM`, and `--stdin-control` (`stop\n`) from Electron.

### 5. Chrome Tab Tracking
- Uses Win32 `EnumWindows` + `GetWindowTextW` (UTF-8) to track the active tab title of each visible `chrome.exe` window (without requiring a browser extension).
- Records tab switches and durations in `chrome_tabs` and emits `chrome_tab_changed` events to the UI.

### 6. Live Ignored-Process Filtering
- Reads `ignored_processes.txt` with `#` comment support, whitespace/`\r` trimming, and case-insensitive matching.
- Checks file timestamps every scan and reloads automatically when edited from the UI (written atomically via `.tmp` + rename).
- Immediately closes active sessions for any app added to the ignore list, and preserves the previous list if the file is temporarily unavailable.

### 7. Dashboard Pages & Visualizations
| Page | What It Does |
| :--- | :--- |
| **Overview** | Displays interactive `MagicBento` summary cards (**Total Time Opened Today**, **Top App Today**, **Tracked Processes**, **Chrome Tabs Open**, **Ignored Processes**), a **Total Time by App (Today)** `ComposedChart` (bars + average-per-session dotted trend line), **Running Now** live timers, and the **Applications (Today)** breakdown table. |
| **Usage Pie** | Digital-Wellbeing-style donut chart showing up to 15 individual apps (`>= 1.5%` share) and compressing very-less-used apps into a **Less used** slice with an inspectable list. |
| **Chrome Tabs** | Shows **Open Chrome Tabs Now** with live ticking timers, **Chrome Tabs Today (By Total Time)** aggregated by title, and **Recent Tab Switches (Today)**. |
| **Previous Days** | **Week-wise Usage (Last 12 Weeks)** and **Month-wise Usage (Last 12 Months)** `ComposedChart` graphs at the top, plus a date picker (**Yesterday** / **Today** / calendar) to inspect any past day's total open time, app chart, and breakdown table. |
| **Sessions** | Searchable log of recent application sessions with status (`Running` / `Closed`), start/end timestamps, duration, and process count. |
| **Ignored** | Add or remove ignored `.exe` names from `ignored_processes.txt` with instant live reload in `tracker.exe`. |

### 8. System Tray, RAM-Saving Close & Auto-Start
- **Splash Screen:** Native frameless splash window (`public/splash.html`) displays the animated startup SVG immediately with zero white-screen flash.
- **Close (`X`) Frees RAM:** Clicking **X** destroys the Electron `BrowserWindow` and terminates the Chromium Renderer process to save RAM while `tracker.exe` and the tray icon stay running.
- **Minimize (`_`) to Tray:** Minimizing hides the window to the Windows System Tray; clicking the tray icon recreates/restores the UI on demand.
- **Live Tray Tooltip:** Hovering over the system tray icon displays `TraceTime (Tracking | Paused)` and **Today Uptime**.
- **Start on Boot:** Toggleable **Start on boot (`NO` / `YES`)** 3D rocker switch in the header configures Windows login auto-start with `--hidden` so it boots silently into the tray.
- **Single-Instance Lock:** Prevents duplicate copies of TraceTime from launching.

---

## Architecture

```text
React UI (src/App.tsx)
   ↕  window.traceTime (contextBridge in electron/preload.ts)
Electron Main Process (electron/main.ts)
   ├── spawns & reads JSON stdout / writes "stop\n" stdin ──▶ tracker.exe (C++17)
   ├── reads (WAL + query_only + 3s timeout) via sqlite3.exe ▶ tracetime.db
   └── atomic write (.tmp + rename) ────────────────────────▶ ignored_processes.txt
```

- **Dev paths:** Reads/writes inside `track/`.
- **Packaged paths:** Reads `tracker.exe` and `sqlite3.exe` from `process.resourcesPath`, and stores `tracetime.db`, `tracker.log`, and `ignored_processes.txt` in `app.getPath('userData')`.

---

## Database Schema

All tables live in `tracetime.db` (SQLite WAL mode with indexes on `is_active`, `process_id`, `app_key`, `hwnd`, and timestamps):

- **`tracker_state`**: Single-row heartbeat (`id = 1`, `last_active_time`) for crash recovery.
- **`usage_sessions`**: Per-PID process sessions (`app_name`, `process_id`, `start_time`, `end_time`, `duration`, `is_active`).
- **`app_sessions`**: Logical application-level sessions (`app_name`, `app_key`, `start_time`, `end_time`, `duration`, `is_active`, `process_count`).
- **`chrome_tabs`**: Active Chrome window tab sessions (`hwnd`, `title`, `is_focused`, `start_time`, `end_time`, `duration`, `is_active`).

---

## Getting Started

### Development Mode

```powershell
npm install
npm run dev
```

### Compiling the C++ Backend

If you modify `track/tracker.cpp`, recompile `tracker.exe` (and `sqlite3.exe` if needed):

```powershell
g++ -std=c++17 -O2 -Wall -Wextra -Werror track\tracker.cpp track\sqlite3.o -o track\tracker.exe
gcc -O2 track\shell.c track\sqlite3.o -o track\sqlite3.exe
```

### Building the Windows Installer

Builds TypeScript, Vite, and packages the NSIS installer (`release/<version>/TraceTime Setup <version>.exe`):

```powershell
npm run build
```

---

## CLI Flags (`tracker.exe`)

| Flag | Description |
| :--- | :--- |
| `--db <path>` | Custom path for `tracetime.db` |
| `--ignore <path>` | Custom path for `ignored_processes.txt` |
| `--log <path>` | Custom path for `tracker.log` |
| `--interval-ms <ms>` | Scan interval in milliseconds (default `1000`, minimum `100`) |
| `--max-scans <N>` | Exit cleanly after `N` scans (useful for automated tests) |
| `--stdin-control` | Listen on `stdin` for `stop` / `quit` / `exit` or EOF for clean shutdown |

---

## Project Structure

```text
Tracker/
├── electron/
│   ├── main.ts            # Window lifecycle, tray, auto-start, SQLite & tracker IPC
│   └── preload.ts         # contextBridge API exposed as window.traceTime
├── public/
│   ├── icon.png / .ico    # Custom TraceTime TT clock + heart icon
│   └── splash.html        # Native startup loader window
├── src/
│   ├── App.tsx / App.css  # Main dashboard, charts, Chrome tabs, history & settings
│   ├── MagicBento.tsx     # Interactive spotlight bento grid
│   └── components/
│       └── StartupLoader.tsx
├── track/
│   ├── tracker.cpp        # C++17 process, sleep, recovery & Chrome tab engine
│   ├── ignored_processes.txt
│   ├── sqlite3.c / .h / .o / shell.c
│   ├── tracker.exe        # Compiled backend binary
│   └── sqlite3.exe        # Compiled SQLite CLI for Electron read queries
├── electron-builder.json5
└── package.json
```
