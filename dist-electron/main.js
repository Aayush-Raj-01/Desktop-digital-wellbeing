import { app, BrowserWindow, ipcMain } from "electron";
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import path from "node:path";
const __dirname$1 = path.dirname(fileURLToPath(import.meta.url));
const execFileAsync = promisify(execFile);
process.env.APP_ROOT = path.join(__dirname$1, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
let win;
let trackerProc = null;
let isQuitting = false;
function getTrackPaths() {
  const trackDir = app.isPackaged ? path.join(process.resourcesPath, "track") : path.join(process.env.APP_ROOT, "track");
  return {
    trackerExe: path.join(trackDir, "tracker.exe"),
    dbPath: path.join(trackDir, "tracetime.db"),
    ignorePath: path.join(trackDir, "ignored_processes.txt"),
    logPath: path.join(trackDir, "tracker.log"),
    sqliteExe: path.join(trackDir, "sqlite3.exe")
  };
}
function startTracker() {
  if (trackerProc && !trackerProc.killed) {
    return { running: true, pid: trackerProc.pid ?? null };
  }
  const { trackerExe, dbPath, ignorePath, logPath } = getTrackPaths();
  if (!fs.existsSync(trackerExe)) {
    throw new Error(`tracker.exe not found at ${trackerExe}`);
  }
  const child = spawn(
    trackerExe,
    ["--db", dbPath, "--ignore", ignorePath, "--log", logPath, "--stdin-control"],
    { windowsHide: true, stdio: ["pipe", "pipe", "pipe"] }
  );
  trackerProc = child;
  let buffer = "";
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const raw of lines) {
      const line = raw.trim();
      if (!line.startsWith("{")) continue;
      try {
        const evt = JSON.parse(line);
        win == null ? void 0 : win.webContents.send("tracker:event", evt);
      } catch {
      }
    }
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => {
    console.error("[tracker stderr]", chunk.trim());
  });
  child.on("exit", (code) => {
    if (trackerProc === child) trackerProc = null;
    win == null ? void 0 : win.webContents.send("tracker:status-changed", { running: false, code });
  });
  return { running: true, pid: child.pid ?? null };
}
function stopTracker() {
  return new Promise((resolve) => {
    const child = trackerProc;
    if (!child) return resolve();
    const fallback = setTimeout(() => {
      if (!child.killed) child.kill();
      resolve();
    }, 2500);
    child.once("exit", () => {
      clearTimeout(fallback);
      resolve();
    });
    try {
      child.stdin.write("stop\n");
      child.stdin.end();
    } catch {
      child.kill();
    }
  });
}
async function runSqliteJson(sql) {
  const { sqliteExe, dbPath } = getTrackPaths();
  if (!fs.existsSync(dbPath) || !fs.existsSync(sqliteExe)) return [];
  try {
    const { stdout } = await execFileAsync(
      sqliteExe,
      ["-readonly", "-json", dbPath, sql],
      { windowsHide: true, timeout: 5e3 }
    );
    const trimmed = stdout.trim();
    return trimmed ? JSON.parse(trimmed) : [];
  } catch {
    return [];
  }
}
function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname$1, "preload.mjs")
    }
  });
  win.setMenu(null);
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
}
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
app.on("before-quit", async (e) => {
  if (trackerProc && !isQuitting) {
    e.preventDefault();
    isQuitting = true;
    await stopTracker();
    app.quit();
  }
});
app.whenReady().then(() => {
  ipcMain.handle("tracker:start", () => startTracker());
  ipcMain.handle("tracker:stop", () => stopTracker());
  ipcMain.handle("tracker:status", () => ({
    running: Boolean(trackerProc && !trackerProc.killed),
    pid: (trackerProc == null ? void 0 : trackerProc.pid) ?? null
  }));
  ipcMain.handle("db:get-dashboard", async () => {
    var _a;
    const startOfDay = /* @__PURE__ */ new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayStartSec = Math.floor(startOfDay.getTime() / 1e3);
    const [activeApps, appTotals, recentSessions, firstOpenRows] = await Promise.all([
      runSqliteJson(`
        SELECT id, app_name, app_key, start_time, process_count
        FROM app_sessions
        WHERE is_active = 1
        ORDER BY start_time DESC;
      `),
      runSqliteJson(`
        SELECT
          app_key,
          MAX(app_name) AS app_name,
          COUNT(*) AS session_count,
          SUM(
            CASE
              WHEN is_active = 1 THEN MAX(0, CAST(strftime('%s','now') AS INTEGER) - start_time)
              ELSE COALESCE(duration, 0)
            END
          ) AS total_duration,
          MAX(is_active) AS is_active
        FROM app_sessions
        GROUP BY app_key
        ORDER BY total_duration DESC
        LIMIT 25;
      `),
      runSqliteJson(`
        SELECT id, app_name, app_key, start_time, end_time, duration, is_active, process_count
        FROM app_sessions
        ORDER BY start_time DESC
        LIMIT 50;
      `),
      runSqliteJson(`
        SELECT MIN(start_time) AS first_open_today
        FROM app_sessions
        WHERE start_time >= ${todayStartSec};
      `)
    ]);
    const firstOpenToday = ((_a = firstOpenRows[0]) == null ? void 0 : _a.first_open_today) ?? null;
    return { activeApps, appTotals, recentSessions, firstOpenToday };
  });
  ipcMain.handle("ignore:get", () => {
    const { ignorePath } = getTrackPaths();
    if (!fs.existsSync(ignorePath)) return [];
    return fs.readFileSync(ignorePath, "utf8").split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0 && !line.startsWith("#"));
  });
  ipcMain.handle("ignore:save", (_event, entries) => {
    const { ignorePath } = getTrackPaths();
    const normalized = Array.from(
      new Set(
        entries.map((e) => e.trim()).filter((e) => e.length > 0 && !e.startsWith("#"))
      )
    );
    const tmpPath = `${ignorePath}.tmp`;
    fs.writeFileSync(tmpPath, normalized.join("\r\n") + "\r\n", "utf8");
    fs.renameSync(tmpPath, ignorePath);
    return normalized;
  });
  createWindow();
  startTracker();
});
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
