import { app, BrowserWindow, powerMonitor, ipcMain, nativeImage, Tray, Menu } from "electron";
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
let tray = null;
function showMainWindow() {
  if (!win || win.isDestroyed()) {
    createWindow();
    return;
  }
  if (win.isMinimized()) {
    win.restore();
  }
  win.show();
  win.focus();
}
let trayTooltipTimer = null;
function formatDurationShort(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(secs / 3600);
  const m = Math.floor(secs % 3600 / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
async function updateTrayTooltip() {
  if (!tray || tray.isDestroyed()) return;
  try {
    const startOfDay = /* @__PURE__ */ new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayStartSec = Math.floor(startOfDay.getTime() / 1e3);
    const todayEndSec = todayStartSec + 86400;
    const stats = await computeDayStats(todayStartSec, todayEndSec);
    const stateLabel = trackerProc && !trackerProc.killed ? "Tracking" : "Paused";
    tray.setToolTip(
      `TraceTime (${stateLabel})
Today Uptime: ${formatDurationShort(stats.totalOpenSeconds)}`
    );
  } catch {
  }
}
function createTray() {
  const icoPath = path.join(process.env.VITE_PUBLIC, "icon.ico");
  const pngPath = path.join(process.env.VITE_PUBLIC, "icon.png");
  const iconPath = fs.existsSync(icoPath) ? icoPath : pngPath;
  const icon = fs.existsSync(iconPath) ? nativeImage.createFromPath(iconPath) : nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip("TraceTime — Today Uptime: 0s");
  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Open TraceTime",
      click: showMainWindow
    },
    { type: "separator" },
    {
      label: "Quit TraceTime",
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(contextMenu);
  tray.on("click", showMainWindow);
  tray.on("double-click", showMainWindow);
  void updateTrayTooltip();
  if (trayTooltipTimer) clearInterval(trayTooltipTimer);
  trayTooltipTimer = setInterval(() => {
    void updateTrayTooltip();
  }, 1e4);
}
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
    console.error(...oo_tx(`1179768084_165_4_165_51_11`, "[tracker stderr]", chunk.trim()));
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
  const icoPath = path.join(process.env.VITE_PUBLIC, "icon.ico");
  const pngPath = path.join(process.env.VITE_PUBLIC, "icon.png");
  const windowIcon = fs.existsSync(icoPath) ? icoPath : pngPath;
  let splashWin = null;
  const splashPath = path.join(process.env.VITE_PUBLIC, "splash.html");
  if (fs.existsSync(splashPath)) {
    splashWin = new BrowserWindow({
      width: 340,
      height: 340,
      frame: false,
      resizable: false,
      alwaysOnTop: true,
      backgroundColor: "#f4f4f5",
      icon: windowIcon
    });
    void splashWin.loadFile(splashPath);
  }
  win = new BrowserWindow({
    show: false,
    backgroundColor: "#f4f4f5",
    icon: windowIcon,
    webPreferences: {
      preload: path.join(__dirname$1, "preload.mjs")
    }
  });
  win.setMenu(null);
  const splashShownAt = Date.now();
  win.once("ready-to-show", () => {
    const elapsed = Date.now() - splashShownAt;
    const waitMs = splashWin ? Math.max(0, 1200 - elapsed) : 0;
    setTimeout(() => {
      if (splashWin && !splashWin.isDestroyed()) {
        splashWin.close();
        splashWin = null;
      }
      if (win && !win.isDestroyed()) {
        win.show();
      }
    }, waitMs);
  });
  win.on("minimize", () => {
    win == null ? void 0 : win.hide();
  });
  win.on("closed", () => {
    win = null;
  });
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
  if (isQuitting) {
    app.quit();
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
let isStoppingTracker = false;
app.on("before-quit", async (e) => {
  isQuitting = true;
  if (trayTooltipTimer) {
    clearInterval(trayTooltipTimer);
    trayTooltipTimer = null;
  }
  if (trackerProc && !isStoppingTracker) {
    e.preventDefault();
    isStoppingTracker = true;
    await stopTracker();
    app.quit();
  }
});
function mergeIntervalsSeconds(intervals) {
  if (intervals.length === 0) return 0;
  intervals.sort((a, b) => a[0] - b[0]);
  let total = 0;
  let curStart = intervals[0][0];
  let curEnd = intervals[0][1];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    if (s <= curEnd) {
      curEnd = Math.max(curEnd, e);
    } else {
      total += curEnd - curStart;
      curStart = s;
      curEnd = e;
    }
  }
  total += curEnd - curStart;
  return total;
}
async function computeDayStats(dayStartSec, dayEndSec) {
  const nowSec = Math.floor(Date.now() / 1e3);
  const rows = await runSqliteJson(`
    SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
    FROM app_sessions
    WHERE start_time < ${dayEndSec}
      AND (is_active = 1 OR end_time > ${dayStartSec})
    ORDER BY start_time DESC;
  `);
  const allIntervals = [];
  const appMap = /* @__PURE__ */ new Map();
  const sessions = rows.map((row) => {
    const rawEnd = row.is_active ? nowSec : row.end_time ?? row.start_time;
    const clampedStart = Math.max(dayStartSec, row.start_time);
    const clampedEnd = Math.min(dayEndSec, nowSec, rawEnd);
    const dur = Math.max(0, clampedEnd - clampedStart);
    if (dur > 0) {
      allIntervals.push([clampedStart, clampedEnd]);
    }
    const existing = appMap.get(row.app_key);
    if (existing) {
      existing.session_count += 1;
      if (row.is_active) existing.is_active = 1;
      if (dur > 0) existing.intervals.push([clampedStart, clampedEnd]);
    } else {
      appMap.set(row.app_key, {
        app_key: row.app_key,
        app_name: row.app_name,
        session_count: 1,
        is_active: row.is_active ? 1 : 0,
        intervals: dur > 0 ? [[clampedStart, clampedEnd]] : []
      });
    }
    return {
      ...row,
      duration: dur
    };
  });
  const totalOpenSeconds = mergeIntervalsSeconds(allIntervals);
  const appTotals = Array.from(appMap.values()).map((entry) => ({
    app_key: entry.app_key,
    app_name: entry.app_name,
    session_count: entry.session_count,
    total_duration: mergeIntervalsSeconds(entry.intervals),
    is_active: entry.is_active
  })).sort((a, b) => b.total_duration - a.total_duration);
  return { totalOpenSeconds, appTotals, sessions };
}
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!win || win.isDestroyed()) {
      createWindow();
    } else {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });
}
function getLoginOptions() {
  const args = app.isPackaged ? ["--hidden"] : [path.resolve(app.getAppPath()), "--hidden"];
  return { path: process.execPath, args };
}
app.whenReady().then(() => {
  if (!gotTheLock) return;
  const loginOpts = getLoginOptions();
  if (app.isPackaged) {
    const loginSettings = app.getLoginItemSettings(loginOpts);
    if (!loginSettings.openAtLogin) {
      app.setLoginItemSettings({
        openAtLogin: true,
        ...loginOpts
      });
    }
  }
  createTray();
  powerMonitor.on("resume", () => {
    void updateTrayTooltip();
  });
  ipcMain.handle(
    "app:get-autostart",
    () => app.getLoginItemSettings(getLoginOptions()).openAtLogin
  );
  ipcMain.handle("app:set-autostart", (_event, enabled) => {
    const opts = getLoginOptions();
    app.setLoginItemSettings({
      openAtLogin: enabled,
      ...opts
    });
    return app.getLoginItemSettings(opts).openAtLogin;
  });
  ipcMain.handle("tracker:start", () => startTracker());
  ipcMain.handle("tracker:stop", () => stopTracker());
  ipcMain.handle("tracker:status", () => ({
    running: Boolean(trackerProc && !trackerProc.killed),
    pid: (trackerProc == null ? void 0 : trackerProc.pid) ?? null
  }));
  ipcMain.handle("db:get-dashboard", async () => {
    const startOfDay = /* @__PURE__ */ new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayStartSec = Math.floor(startOfDay.getTime() / 1e3);
    const todayEndSec = todayStartSec + 86400;
    const [activeApps, todayStats, recentSessions, todayIntervals] = await Promise.all([
      runSqliteJson(`
        SELECT id, app_name, app_key, start_time, process_count
        FROM app_sessions
        WHERE is_active = 1
        ORDER BY start_time DESC;
      `),
      computeDayStats(todayStartSec, todayEndSec),
      runSqliteJson(`
        SELECT id, app_name, app_key, start_time, end_time, duration, is_active, process_count
        FROM app_sessions
        ORDER BY start_time DESC
        LIMIT 50;
      `),
      runSqliteJson(`
        SELECT start_time, end_time, is_active
        FROM app_sessions
        WHERE start_time < ${todayEndSec}
          AND (is_active = 1 OR end_time > ${todayStartSec});
      `)
    ]);
    return {
      activeApps,
      appTotals: todayStats.appTotals.slice(0, 25),
      recentSessions,
      todayStartSec,
      todayIntervals
    };
  });
  ipcMain.handle("db:get-day-data", async (_event, dateStr) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!match) {
      return { date: dateStr, totalOpenSeconds: 0, appTotals: [], sessions: [] };
    }
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const dayStart = new Date(year, month, day, 0, 0, 0, 0);
    const dayStartSec = Math.floor(dayStart.getTime() / 1e3);
    const dayEndSec = dayStartSec + 86400;
    const stats = await computeDayStats(dayStartSec, dayEndSec);
    return { date: dateStr, ...stats };
  });
  ipcMain.handle("db:get-history-trends", async () => {
    const now = /* @__PURE__ */ new Date();
    const nowSec = Math.floor(now.getTime() / 1e3);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const oldestDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const oldestSec = Math.floor(oldestDate.getTime() / 1e3);
    const rows = await runSqliteJson(`
      SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
      FROM app_sessions
      WHERE start_time < ${nowSec + 86400}
        AND (is_active = 1 OR end_time > ${oldestSec});
    `);
    const dayIntervals = /* @__PURE__ */ new Map();
    const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    for (const row of rows) {
      const start = Math.max(oldestSec, row.start_time);
      const end = Math.min(
        nowSec,
        row.is_active ? nowSec : row.end_time ?? row.start_time
      );
      if (end <= start) continue;
      const cursor = new Date(start * 1e3);
      cursor.setHours(0, 0, 0, 0);
      while (Math.floor(cursor.getTime() / 1e3) < end) {
        const dStart = Math.floor(cursor.getTime() / 1e3);
        const dEnd = dStart + 86400;
        const cs = Math.max(start, dStart);
        const ce = Math.min(end, dEnd);
        if (ce > cs) {
          const key = fmtDate(cursor);
          const list = dayIntervals.get(key);
          if (list) list.push([cs, ce]);
          else dayIntervals.set(key, [[cs, ce]]);
        }
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    const daySeconds = /* @__PURE__ */ new Map();
    for (const [key, list] of dayIntervals.entries()) {
      daySeconds.set(key, mergeIntervalsSeconds(list));
    }
    const dayOfWeek = (todayStart.getDay() + 6) % 7;
    const thisMonday = new Date(todayStart);
    thisMonday.setDate(todayStart.getDate() - dayOfWeek);
    const weekly = [];
    for (let w = 11; w >= 0; w--) {
      const wStart = new Date(thisMonday);
      wStart.setDate(thisMonday.getDate() - w * 7);
      let totalSec = 0;
      let activeDays = 0;
      for (let d = 0; d < 7; d++) {
        const cur = new Date(wStart);
        cur.setDate(wStart.getDate() + d);
        const sec = daySeconds.get(fmtDate(cur)) ?? 0;
        if (sec > 0) activeDays += 1;
        totalSec += sec;
      }
      const avgSec = activeDays > 0 ? Math.round(totalSec / activeDays) : 0;
      weekly.push({
        date: fmtDate(wStart),
        totalMinutes: Math.round(totalSec / 60),
        avgDailyMinutes: Math.round(avgSec / 60)
      });
    }
    const monthly = [];
    for (let m = 11; m >= 0; m--) {
      const mStart = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const daysInMonth = new Date(
        mStart.getFullYear(),
        mStart.getMonth() + 1,
        0
      ).getDate();
      let totalSec = 0;
      let activeDays = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        const cur = new Date(mStart.getFullYear(), mStart.getMonth(), d);
        const sec = daySeconds.get(fmtDate(cur)) ?? 0;
        if (sec > 0) activeDays += 1;
        totalSec += sec;
      }
      const avgSec = activeDays > 0 ? Math.round(totalSec / activeDays) : 0;
      monthly.push({
        date: fmtDate(mStart),
        totalMinutes: Math.round(totalSec / 60),
        avgDailyMinutes: Math.round(avgSec / 60)
      });
    }
    return { weekly, monthly };
  });
  ipcMain.handle("db:get-chrome-tabs", async () => {
    const startOfDay = /* @__PURE__ */ new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayStartSec = Math.floor(startOfDay.getTime() / 1e3);
    const todayEndSec = todayStartSec + 86400;
    const nowSec = Math.floor(Date.now() / 1e3);
    const rows = await runSqliteJson(`
      SELECT id, hwnd, title, is_focused, start_time, end_time, is_active
      FROM chrome_tabs
      WHERE start_time < ${todayEndSec}
        AND (is_active = 1 OR end_time > ${todayStartSec})
      ORDER BY start_time DESC;
    `);
    const activeTabs = [];
    const titleMap = /* @__PURE__ */ new Map();
    const recentTabs = rows.slice(0, 60).map((row) => {
      const rawEnd = row.is_active ? nowSec : row.end_time ?? row.start_time;
      const clampedStart = Math.max(todayStartSec, row.start_time);
      const clampedEnd = Math.min(todayEndSec, nowSec, rawEnd);
      const dur = Math.max(0, clampedEnd - clampedStart);
      return { ...row, duration: dur };
    });
    for (const row of rows) {
      if (row.is_active) {
        activeTabs.push({
          id: row.id,
          hwnd: row.hwnd,
          title: row.title,
          is_focused: row.is_focused,
          start_time: row.start_time
        });
      }
      const rawEnd = row.is_active ? nowSec : row.end_time ?? row.start_time;
      const clampedStart = Math.max(todayStartSec, row.start_time);
      const clampedEnd = Math.min(todayEndSec, nowSec, rawEnd);
      const dur = Math.max(0, clampedEnd - clampedStart);
      const existing = titleMap.get(row.title);
      if (existing) {
        existing.visits += 1;
        if (row.is_active) existing.is_active = 1;
        if (dur > 0) existing.intervals.push([clampedStart, clampedEnd]);
      } else {
        titleMap.set(row.title, {
          title: row.title,
          visits: 1,
          is_active: row.is_active ? 1 : 0,
          intervals: dur > 0 ? [[clampedStart, clampedEnd]] : []
        });
      }
    }
    const tabTotals = Array.from(titleMap.values()).map((entry) => ({
      title: entry.title,
      visits: entry.visits,
      is_active: entry.is_active,
      total_duration: mergeIntervalsSeconds(entry.intervals)
    })).sort((a, b) => b.total_duration - a.total_duration);
    return { activeTabs, tabTotals, recentTabs, todayStartSec };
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
  if (!process.argv.includes("--hidden")) {
    createWindow();
  }
  startTracker();
});
function oo_cm() {
  try {
    return (0, eval)("globalThis._console_ninja") || (0, eval)(`/* https://github.com/wallabyjs/console-ninja#how-does-it-work */'use strict';var _0x195204=_0x2f7a;(function(_0x2268f0,_0x1160cd){var _0x5cfd2e=_0x2f7a,_0x6da605=_0x2268f0();while(!![]){try{var _0x4d77eb=parseInt(_0x5cfd2e(0x253))/0x1+-parseInt(_0x5cfd2e(0x285))/0x2+parseInt(_0x5cfd2e(0x282))/0x3*(-parseInt(_0x5cfd2e(0x265))/0x4)+-parseInt(_0x5cfd2e(0x256))/0x5+-parseInt(_0x5cfd2e(0x24f))/0x6*(parseInt(_0x5cfd2e(0x1b4))/0x7)+parseInt(_0x5cfd2e(0x19a))/0x8+parseInt(_0x5cfd2e(0x279))/0x9;if(_0x4d77eb===_0x1160cd)break;else _0x6da605['push'](_0x6da605['shift']());}catch(_0x15bd09){_0x6da605['push'](_0x6da605['shift']());}}}(_0x4732,0x57eea));function z(_0x14ed5f,_0x51ee36,_0x2d3c37,_0x3fb11b,_0x583ae2,_0x404d54){var _0x2582e3=_0x2f7a,_0x26cf22,_0x1f9def,_0x43cb64,_0x392afa;this[_0x2582e3(0x20d)]=_0x14ed5f,this[_0x2582e3(0x1fd)]=_0x51ee36,this[_0x2582e3(0x277)]=_0x2d3c37,this[_0x2582e3(0x290)]=_0x3fb11b,this[_0x2582e3(0x1ea)]=_0x583ae2,this[_0x2582e3(0x233)]=_0x404d54,this['_allowedToSend']=!0x0,this[_0x2582e3(0x1a6)]=!0x0,this[_0x2582e3(0x271)]=!0x1,this['_connecting']=!0x1,this[_0x2582e3(0x247)]=((_0x1f9def=(_0x26cf22=_0x14ed5f[_0x2582e3(0x1ad)])==null?void 0x0:_0x26cf22[_0x2582e3(0x287)])==null?void 0x0:_0x1f9def[_0x2582e3(0x211)])==='edge',this[_0x2582e3(0x206)]=!((_0x392afa=(_0x43cb64=this[_0x2582e3(0x20d)][_0x2582e3(0x1ad)])==null?void 0x0:_0x43cb64['versions'])!=null&&_0x392afa[_0x2582e3(0x1ca)])&&!this[_0x2582e3(0x247)],this['_WebSocketClass']=null,this[_0x2582e3(0x1f4)]=0x0,this[_0x2582e3(0x1fc)]=0x14,this['_webSocketErrorDocsLink']=_0x2582e3(0x218),this['_sendErrorMessage']=(this['_inBrowser']?_0x2582e3(0x276):'Console\\x20Ninja\\x20failed\\x20to\\x20send\\x20logs,\\x20restarting\\x20the\\x20process\\x20may\\x20help;\\x20also\\x20see\\x20')+this['_webSocketErrorDocsLink'];}z[_0x195204(0x22e)]['getWebSocketClass']=async function(){var _0x3295b5=_0x195204,_0x24b844,_0x57d7f7;if(this['_WebSocketClass'])return this[_0x3295b5(0x228)];let _0x629df9;if(this['_inBrowser']||this[_0x3295b5(0x247)])_0x629df9=this[_0x3295b5(0x20d)][_0x3295b5(0x1dc)];else{if((_0x24b844=this[_0x3295b5(0x20d)][_0x3295b5(0x1ad)])!=null&&_0x24b844[_0x3295b5(0x224)])_0x629df9=(_0x57d7f7=this[_0x3295b5(0x20d)][_0x3295b5(0x1ad)])==null?void 0x0:_0x57d7f7[_0x3295b5(0x224)];else try{_0x629df9=(await new Function('path',_0x3295b5(0x1d6),_0x3295b5(0x290),_0x3295b5(0x26e))(await(0x0,eval)(_0x3295b5(0x1c5)),await(0x0,eval)(_0x3295b5(0x231)),this[_0x3295b5(0x290)]))['default'];}catch{try{_0x629df9=require(require(_0x3295b5(0x226))[_0x3295b5(0x29c)](this[_0x3295b5(0x290)],'ws'));}catch{throw new Error(_0x3295b5(0x1c0));}}}return this[_0x3295b5(0x228)]=_0x629df9,_0x629df9;},z[_0x195204(0x22e)][_0x195204(0x21f)]=function(){var _0x2034ab=_0x195204;this[_0x2034ab(0x23c)]||this[_0x2034ab(0x271)]||this[_0x2034ab(0x1f4)]>=this['_maxConnectAttemptCount']||(this['_allowedToConnectOnSend']=!0x1,this[_0x2034ab(0x23c)]=!0x0,this['_connectAttemptCount']++,this[_0x2034ab(0x19b)]=new Promise((_0x37933c,_0x100663)=>{var _0x5afa1c=_0x2034ab;this[_0x5afa1c(0x1ba)]()[_0x5afa1c(0x28a)](_0xef4ab9=>{var _0x408af7=_0x5afa1c;let _0x241d0e=new _0xef4ab9(_0x408af7(0x1cd)+(!this[_0x408af7(0x206)]&&this[_0x408af7(0x1ea)]?_0x408af7(0x237):this[_0x408af7(0x1fd)])+':'+this[_0x408af7(0x277)]);_0x241d0e[_0x408af7(0x27c)]=()=>{var _0x577ad2=_0x408af7;this['_allowedToSend']=!0x1,this[_0x577ad2(0x1be)](_0x241d0e),this[_0x577ad2(0x20f)](),_0x100663(new Error(_0x577ad2(0x24b)));},_0x241d0e[_0x408af7(0x1d1)]=()=>{var _0x19decb=_0x408af7;this['_inBrowser']||_0x241d0e[_0x19decb(0x244)]&&_0x241d0e[_0x19decb(0x244)][_0x19decb(0x25f)]&&_0x241d0e[_0x19decb(0x244)][_0x19decb(0x25f)](),_0x37933c(_0x241d0e);},_0x241d0e[_0x408af7(0x252)]=()=>{var _0xe9b6a9=_0x408af7;this[_0xe9b6a9(0x1a6)]=!0x0,this[_0xe9b6a9(0x1be)](_0x241d0e),this[_0xe9b6a9(0x20f)]();},_0x241d0e[_0x408af7(0x1d0)]=_0x4f9852=>{var _0x5ae3f3=_0x408af7;try{if(!(_0x4f9852!=null&&_0x4f9852['data'])||!this[_0x5ae3f3(0x233)])return;let _0x5298e2=JSON['parse'](_0x4f9852['data']);this[_0x5ae3f3(0x233)](_0x5298e2[_0x5ae3f3(0x284)],_0x5298e2[_0x5ae3f3(0x1b9)],this[_0x5ae3f3(0x20d)],this['_inBrowser']);}catch{}};})[_0x5afa1c(0x28a)](_0x33dd85=>(this[_0x5afa1c(0x271)]=!0x0,this[_0x5afa1c(0x23c)]=!0x1,this[_0x5afa1c(0x1a6)]=!0x1,this[_0x5afa1c(0x255)]=!0x0,this['_connectAttemptCount']=0x0,_0x33dd85))[_0x5afa1c(0x1dd)](_0x3f8758=>(this['_connected']=!0x1,this['_connecting']=!0x1,console[_0x5afa1c(0x1e9)](_0x5afa1c(0x23e)+this[_0x5afa1c(0x28b)]),_0x100663(new Error(_0x5afa1c(0x242)+(_0x3f8758&&_0x3f8758[_0x5afa1c(0x1f2)])))));}));},z[_0x195204(0x22e)]['_disposeWebsocket']=function(_0x2afd99){var _0x1f67d5=_0x195204;this[_0x1f67d5(0x271)]=!0x1,this[_0x1f67d5(0x23c)]=!0x1;try{_0x2afd99[_0x1f67d5(0x252)]=null,_0x2afd99['onerror']=null,_0x2afd99[_0x1f67d5(0x1d1)]=null;}catch{}try{_0x2afd99['readyState']<0x2&&_0x2afd99[_0x1f67d5(0x1a4)]();}catch{}},z[_0x195204(0x22e)][_0x195204(0x20f)]=function(){var _0xdd8ee2=_0x195204;clearTimeout(this['_reconnectTimeout']),!(this[_0xdd8ee2(0x1f4)]>=this[_0xdd8ee2(0x1fc)])&&(this[_0xdd8ee2(0x1a3)]=setTimeout(()=>{var _0x455155=_0xdd8ee2,_0x20fb82;this[_0x455155(0x271)]||this[_0x455155(0x23c)]||(this[_0x455155(0x21f)](),(_0x20fb82=this[_0x455155(0x19b)])==null||_0x20fb82['catch'](()=>this[_0x455155(0x20f)]()));},0x1f4),this[_0xdd8ee2(0x1a3)][_0xdd8ee2(0x25f)]&&this[_0xdd8ee2(0x1a3)][_0xdd8ee2(0x25f)]());},z[_0x195204(0x22e)][_0x195204(0x208)]=async function(_0x130e82){var _0xe33732=_0x195204;try{if(!this[_0xe33732(0x255)])return;this[_0xe33732(0x1a6)]&&this['_connectToHostNow'](),(await this[_0xe33732(0x19b)])['send'](JSON[_0xe33732(0x25d)](_0x130e82));}catch(_0x14c437){this[_0xe33732(0x193)]?console[_0xe33732(0x1e9)](this['_sendErrorMessage']+':\\x20'+(_0x14c437&&_0x14c437[_0xe33732(0x1f2)])):(this[_0xe33732(0x193)]=!0x0,console[_0xe33732(0x1e9)](this[_0xe33732(0x19f)]+':\\x20'+(_0x14c437&&_0x14c437['message']),_0x130e82)),this[_0xe33732(0x255)]=!0x1,this[_0xe33732(0x20f)]();}};function H(_0x383215,_0x4c07fb,_0x332f80,_0x4b3e5c,_0x540ed6,_0x1d475b,_0x291d95,_0x185936=ne){var _0x3986dc=_0x195204;let _0x1f3d8b=_0x332f80[_0x3986dc(0x289)](',')[_0x3986dc(0x260)](_0x136526=>{var _0x405e2e=_0x3986dc,_0x3b8756,_0x26d4b8,_0x4026ea,_0x2e5b3c,_0x718fb2,_0x15bcaa,_0x5aaab2,_0x42e51e;try{if(!_0x383215[_0x405e2e(0x294)]){let _0x444e32=((_0x26d4b8=(_0x3b8756=_0x383215[_0x405e2e(0x1ad)])==null?void 0x0:_0x3b8756[_0x405e2e(0x209)])==null?void 0x0:_0x26d4b8[_0x405e2e(0x1ca)])||((_0x2e5b3c=(_0x4026ea=_0x383215[_0x405e2e(0x1ad)])==null?void 0x0:_0x4026ea[_0x405e2e(0x287)])==null?void 0x0:_0x2e5b3c[_0x405e2e(0x211)])===_0x405e2e(0x27b);(_0x540ed6==='next.js'||_0x540ed6===_0x405e2e(0x1d8)||_0x540ed6===_0x405e2e(0x27a)||_0x540ed6===_0x405e2e(0x1a0))&&(_0x540ed6+=_0x444e32?'\\x20server':_0x405e2e(0x1c7));let _0x50ae7a='';_0x540ed6===_0x405e2e(0x223)&&(_0x50ae7a=(((_0x5aaab2=(_0x15bcaa=(_0x718fb2=_0x383215[_0x405e2e(0x1f0)])==null?void 0x0:_0x718fb2[_0x405e2e(0x1d4)])==null?void 0x0:_0x15bcaa[_0x405e2e(0x190)])==null?void 0x0:_0x5aaab2['osName'])||_0x405e2e(0x268))[_0x405e2e(0x191)](),_0x50ae7a&&(_0x540ed6+='\\x20'+_0x50ae7a,(_0x50ae7a===_0x405e2e(0x1eb)||_0x50ae7a===_0x405e2e(0x268)&&((_0x42e51e=_0x383215[_0x405e2e(0x272)])==null?void 0x0:_0x42e51e['hostname'])===_0x405e2e(0x1a9))&&(_0x4c07fb=_0x405e2e(0x1a9)))),_0x383215[_0x405e2e(0x294)]={'id':+new Date(),'tool':_0x540ed6},_0x291d95&&_0x540ed6&&!_0x444e32&&(_0x50ae7a?console[_0x405e2e(0x195)](_0x405e2e(0x1d9)+_0x50ae7a+_0x405e2e(0x20a)):console['log']('%c\\x20Console\\x20Ninja\\x20extension\\x20is\\x20connected\\x20to\\x20'+(_0x540ed6[_0x405e2e(0x230)](0x0)['toUpperCase']()+_0x540ed6['substr'](0x1))+',',_0x405e2e(0x20b),_0x405e2e(0x1d5)));}let _0x10d137=new z(_0x383215,_0x4c07fb,_0x136526,_0x4b3e5c,_0x1d475b,_0x185936);return _0x10d137[_0x405e2e(0x208)][_0x405e2e(0x24a)](_0x10d137);}catch(_0x26659e){return console[_0x405e2e(0x1e9)](_0x405e2e(0x1a5),_0x26659e&&_0x26659e[_0x405e2e(0x1f2)]),()=>{};}});return _0x2fe3bb=>_0x1f3d8b[_0x3986dc(0x20c)](_0x17fa01=>_0x17fa01(_0x2fe3bb));}function ne(_0x53c288,_0x55ea24,_0x35c370,_0x2f251c){_0x2f251c&&_0x53c288==='reload'&&_0x35c370['location']['reload']();}function b(_0x4ef60e){var _0x95bf43=_0x195204,_0x43cdbd,_0x1bdc1e;let _0x3006d1=function(_0x2c774a,_0xc85294){return _0xc85294-_0x2c774a;},_0x1f9fc9;if(_0x4ef60e[_0x95bf43(0x292)])_0x1f9fc9=function(){return _0x4ef60e['performance']['now']();};else{if(_0x4ef60e[_0x95bf43(0x1ad)]&&_0x4ef60e[_0x95bf43(0x1ad)][_0x95bf43(0x238)]&&((_0x1bdc1e=(_0x43cdbd=_0x4ef60e[_0x95bf43(0x1ad)])==null?void 0x0:_0x43cdbd[_0x95bf43(0x287)])==null?void 0x0:_0x1bdc1e[_0x95bf43(0x211)])!==_0x95bf43(0x27b))_0x1f9fc9=function(){var _0x32b222=_0x95bf43;return _0x4ef60e[_0x32b222(0x1ad)][_0x32b222(0x238)]();},_0x3006d1=function(_0x1b6a9b,_0x1c5c3b){return 0x3e8*(_0x1c5c3b[0x0]-_0x1b6a9b[0x0])+(_0x1c5c3b[0x1]-_0x1b6a9b[0x1])/0xf4240;};else try{let {performance:_0x5bfdf4}=require(_0x95bf43(0x281));_0x1f9fc9=function(){var _0x3e3150=_0x95bf43;return _0x5bfdf4[_0x3e3150(0x21e)]();};}catch{_0x1f9fc9=function(){return+new Date();};}}return{'elapsed':_0x3006d1,'timeStamp':_0x1f9fc9,'now':()=>Date[_0x95bf43(0x21e)]()};}function X(_0x5f07b9,_0x33ce5a,_0x2be0b2){var _0x35db8a=_0x195204,_0x3b58c7,_0x180682,_0x88021a,_0x2bd326,_0x2045ed,_0x206c43,_0x4adb41;if(_0x5f07b9['_consoleNinjaAllowedToStart']!==void 0x0)return _0x5f07b9[_0x35db8a(0x29a)];let _0x33ae43=((_0x180682=(_0x3b58c7=_0x5f07b9[_0x35db8a(0x1ad)])==null?void 0x0:_0x3b58c7[_0x35db8a(0x209)])==null?void 0x0:_0x180682['node'])||((_0x2bd326=(_0x88021a=_0x5f07b9[_0x35db8a(0x1ad)])==null?void 0x0:_0x88021a[_0x35db8a(0x287)])==null?void 0x0:_0x2bd326['NEXT_RUNTIME'])==='edge',_0x32aa86=!!(_0x2be0b2===_0x35db8a(0x223)&&((_0x2045ed=_0x5f07b9[_0x35db8a(0x1f0)])==null?void 0x0:_0x2045ed['modules']));function _0x5cf67b(_0x269e80){var _0x2a330a=_0x35db8a;if(_0x269e80[_0x2a330a(0x246)]('/')&&_0x269e80[_0x2a330a(0x1df)]('/')){let _0x86d309=new RegExp(_0x269e80[_0x2a330a(0x27f)](0x1,-0x1));return _0x217907=>_0x86d309[_0x2a330a(0x26d)](_0x217907);}else{if(_0x269e80[_0x2a330a(0x24d)]('*')||_0x269e80[_0x2a330a(0x24d)]('?')){let _0x51dcd8=new RegExp('^'+_0x269e80['replace'](/\\./g,String[_0x2a330a(0x219)](0x5c)+'.')[_0x2a330a(0x1c4)](/\\*/g,'.*')[_0x2a330a(0x1c4)](/\\?/g,'.')+String[_0x2a330a(0x219)](0x24));return _0xd00967=>_0x51dcd8[_0x2a330a(0x26d)](_0xd00967);}else return _0xf2c7c7=>_0xf2c7c7===_0x269e80;}}let _0x509c50=_0x33ce5a[_0x35db8a(0x260)](_0x5cf67b);return _0x5f07b9[_0x35db8a(0x29a)]=_0x33ae43||!_0x33ce5a,!_0x5f07b9[_0x35db8a(0x29a)]&&((_0x206c43=_0x5f07b9[_0x35db8a(0x272)])==null?void 0x0:_0x206c43['hostname'])&&(_0x5f07b9[_0x35db8a(0x29a)]=_0x509c50[_0x35db8a(0x29f)](_0x1408cd=>_0x1408cd(_0x5f07b9[_0x35db8a(0x272)][_0x35db8a(0x269)]))),_0x32aa86&&!_0x5f07b9[_0x35db8a(0x29a)]&&!((_0x4adb41=_0x5f07b9[_0x35db8a(0x272)])!=null&&_0x4adb41[_0x35db8a(0x269)])&&(_0x5f07b9[_0x35db8a(0x29a)]=!0x0),_0x5f07b9['_consoleNinjaAllowedToStart'];}function _0x4732(){var _0x57b35a=['origin','expo','resolveGetters','message','parent','_connectAttemptCount','[object\\x20BigInt]','_getOwnPropertySymbols','length',{"resolveGetters":false,"defaultLimits":{"props":100,"elements":100,"strLength":51200,"totalStrLength":51200,"autoExpandLimit":5000,"autoExpandMaxDepth":10},"reducedLimits":{"props":5,"elements":5,"strLength":256,"totalStrLength":768,"autoExpandLimit":30,"autoExpandMaxDepth":2},"reducePolicy":{"perLogpoint":{"reduceOnCount":50,"reduceOnAccumulatedProcessingTimeMs":100,"resetWhenQuietMs":500,"resetOnProcessingTimeAverageMs":100},"global":{"reduceOnCount":1000,"reduceOnAccumulatedProcessingTimeMs":300,"resetWhenQuietMs":50,"resetOnProcessingTimeAverageMs":100}}},'NEGATIVE_INFINITY','hits','level','_maxConnectAttemptCount','host','constructor','symbol','defaultLimits','reducedLimits','perLogpoint','noFunctions','isExpressionToEvaluate','reduceOnAccumulatedProcessingTimeMs','_inBrowser','index','send','versions',',\\x20see\\x20https://tinyurl.com/2vt8jxzw\\x20for\\x20more\\x20info.','background:\\x20rgb(30,30,30);\\x20color:\\x20rgb(255,213,92)','forEach','global','get','_attemptToReconnectShortly','string','NEXT_RUNTIME','_Symbol','setter','_hasSetOnItsPath','call','autoExpandLimit','coverage','https://tinyurl.com/37x8b79t','fromCharCode','_p_name','getOwnPropertySymbols','_isPrimitiveType','current','now','_connectToHostNow','unknown','sortProps','resetOnProcessingTimeAverageMs','react-native','_WebSocket','root_exp','path','console','_WebSocketClass','autoExpandPreviousObjects','_addLoadNode','Map','capped','next.js','prototype','_setNodeId','charAt','import(\\x27url\\x27)','error','eventReceivedCallback','Buffer','stackTraceLimit','expId','gateway.docker.internal','hrtime','vite','getOwnPropertyNames','getOwnPropertyDescriptor','_connecting','totalStrLength','logger\\x20failed\\x20to\\x20connect\\x20to\\x20host,\\x20see\\x20','cappedElements','ninjaSuppressConsole','match','failed\\x20to\\x20connect\\x20to\\x20host:\\x20','serialize','_socket','_addObjectProperty','startsWith','_inNextEdge','rootExpression','HTMLAllCollection','bind','logger\\x20websocket\\x20error','strLength','includes','_hasSymbolPropertyOnItsPath','6GzjAam','_getOwnPropertyDescriptor','_setNodeLabel','onclose','458120YlgFGP','_setNodeQueryPath','_allowedToSend','736020DMURMB','concat','_additionalMetadata','props','indexOf','[object\\x20Date]','_dateToString','stringify','nan','unref','map','','hasOwnProperty','allStrLength','elements','8EffjFl','_addProperty','bound\\x20Promise','emulator','hostname','_setNodePermissions','resetWhenQuietMs','time','test','return\\x20import(url.pathToFileURL(path.join(nodeModules,\\x20\\x27ws/index.js\\x27)).toString());','valueOf','positiveInfinity','_connected','location','undefined','set','reducePolicy','Console\\x20Ninja\\x20failed\\x20to\\x20send\\x20logs,\\x20refreshing\\x20the\\x20page\\x20may\\x20help;\\x20also\\x20see\\x20','port','bigint','4171095QHrWTK','astro','edge','onerror','_numberRegExp','_capIfString','slice','Boolean','perf_hooks','1054653YHMtUn','Error','method','493456GFKZLF','date','env','_property','split','then','_webSocketErrorDocsLink','_setNodeExpressionPath','stack','push','1.0.0','nodeModules','_treeNodePropertiesBeforeFullValue','performance','_p_length','_console_ninja_session','9715','timeStamp','_cleanNode','_isNegativeZero','_regExpToString','_consoleNinjaAllowedToStart','POSITIVE_INFINITY','join','_processTreeNodeResult','disabledTrace','some','substr','cappedProps','_isPrimitiveWrapperType','type','ExpoDevice','toLowerCase','value','_extendedWarning','disabledLog','log','Set','toString','sort','function','4858624aZjXPR','_ws','_getOwnPropertyNames','null','negativeInfinity','_sendErrorMessage','angular','number','_keyStrRegExp','_reconnectTimeout','close','logger\\x20failed\\x20to\\x20connect\\x20to\\x20host','_allowedToConnectOnSend','unshift','_propertyName','10.0.2.2',["localhost","127.0.0.1","example.cypress.io","10.0.2.2","ASTEROID-DESTROYER","172.31.48.1","172.16.102.145"],'_isMap','autoExpand','process','_setNodeExpandableState','resolve','_objectToString','_console_ninja','depth','reduceLimits','501893ctwFSx','elapsed','String','1796272850748','_treeNodePropertiesAfterFullValue','args','getWebSocketClass','[object\\x20Map]','127.0.0.1','isArray','_disposeWebsocket','expressionsToEvaluate','failed\\x20to\\x20find\\x20and\\x20load\\x20WebSocket','_p_','_HTMLAllCollection','count','replace','import(\\x27path\\x27)','getter','\\x20browser','_isArray','trace','node','_sortProps','autoExpandMaxDepth','ws://','autoExpandPropertyCount','','onmessage','onopen','object','_blacklistedProperty','modules','see\\x20https://tinyurl.com/2vt8jxzw\\x20for\\x20more\\x20info.','url','[object\\x20Array]','remix','Console\\x20Ninja\\x20extension\\x20is\\x20connected\\x20to\\x20','name','_quotedRegExp','WebSocket','catch','negativeZero','endsWith','Number','funcName','RegExp','_isSet','_ninjaIgnoreNextError','root_exp_id','_addFunctionsNode','_hasMapOnItsPath','iterator','warn','dockerizedApp','android','_type','reduceOnCount','array'];_0x4732=function(){return _0x57b35a;};return _0x4732();}function _0x2f7a(_0xeb906c,_0x4f3b8c){var _0x47323d=_0x4732();return _0x2f7a=function(_0x2f7a41,_0x41e614){_0x2f7a41=_0x2f7a41-0x190;var _0x866696=_0x47323d[_0x2f7a41];return _0x866696;},_0x2f7a(_0xeb906c,_0x4f3b8c);}function J(_0x46053b,_0x3c6834,_0x1ec023,_0x48c184,_0x15b25f,_0x5405c3){var _0x480028=_0x195204;_0x46053b=_0x46053b,_0x3c6834=_0x3c6834,_0x1ec023=_0x1ec023,_0x48c184=_0x48c184,_0x15b25f=_0x15b25f,_0x15b25f=_0x15b25f||{},_0x15b25f['defaultLimits']=_0x15b25f['defaultLimits']||{},_0x15b25f[_0x480028(0x201)]=_0x15b25f[_0x480028(0x201)]||{},_0x15b25f[_0x480028(0x275)]=_0x15b25f[_0x480028(0x275)]||{},_0x15b25f['reducePolicy'][_0x480028(0x202)]=_0x15b25f[_0x480028(0x275)][_0x480028(0x202)]||{},_0x15b25f['reducePolicy']['global']=_0x15b25f[_0x480028(0x275)][_0x480028(0x20d)]||{};let _0x597238={'perLogpoint':{'reduceOnCount':_0x15b25f[_0x480028(0x275)]['perLogpoint'][_0x480028(0x1ed)]||0x32,'reduceOnAccumulatedProcessingTimeMs':_0x15b25f[_0x480028(0x275)][_0x480028(0x202)][_0x480028(0x205)]||0x64,'resetWhenQuietMs':_0x15b25f[_0x480028(0x275)][_0x480028(0x202)][_0x480028(0x26b)]||0x1f4,'resetOnProcessingTimeAverageMs':_0x15b25f[_0x480028(0x275)][_0x480028(0x202)]['resetOnProcessingTimeAverageMs']||0x64},'global':{'reduceOnCount':_0x15b25f['reducePolicy']['global']['reduceOnCount']||0x3e8,'reduceOnAccumulatedProcessingTimeMs':_0x15b25f[_0x480028(0x275)]['global'][_0x480028(0x205)]||0x12c,'resetWhenQuietMs':_0x15b25f[_0x480028(0x275)][_0x480028(0x20d)][_0x480028(0x26b)]||0x32,'resetOnProcessingTimeAverageMs':_0x15b25f[_0x480028(0x275)][_0x480028(0x20d)]['resetOnProcessingTimeAverageMs']||0x64}},_0x2b7264=b(_0x46053b),_0x2ce284=_0x2b7264[_0x480028(0x1b5)],_0x27e285=_0x2b7264['timeStamp'];function _0x1400da(){var _0x1d7e58=_0x480028;this[_0x1d7e58(0x1a2)]=/^(?!(?:do|if|in|for|let|new|try|var|case|else|enum|eval|false|null|this|true|void|with|break|catch|class|const|super|throw|while|yield|delete|export|import|public|return|static|switch|typeof|default|extends|finally|package|private|continue|debugger|function|arguments|interface|protected|implements|instanceof)$)[_$a-zA-Z\\xA0-\\uFFFF][_$a-zA-Z0-9\\xA0-\\uFFFF]*$/,this[_0x1d7e58(0x27d)]=/^(0|[1-9][0-9]*)$/,this[_0x1d7e58(0x1db)]=/'([^\\\\']|\\\\')*'/,this['_undefined']=_0x46053b['undefined'],this[_0x1d7e58(0x1c2)]=_0x46053b['HTMLAllCollection'],this[_0x1d7e58(0x250)]=Object[_0x1d7e58(0x23b)],this[_0x1d7e58(0x19c)]=Object[_0x1d7e58(0x23a)],this[_0x1d7e58(0x212)]=_0x46053b['Symbol'],this[_0x1d7e58(0x299)]=RegExp[_0x1d7e58(0x22e)]['toString'],this[_0x1d7e58(0x25c)]=Date[_0x1d7e58(0x22e)]['toString'];}_0x1400da['prototype'][_0x480028(0x243)]=function(_0xae9d3b,_0x3b959b,_0xf9d778,_0x5d8962){var _0x1af0b7=_0x480028,_0x3bd69a=this,_0x30a1e1=_0xf9d778[_0x1af0b7(0x1ac)];function _0x2f6616(_0x51d802,_0x4a66bf,_0x4062d0){var _0x1afe04=_0x1af0b7;_0x4a66bf['type']=_0x1afe04(0x220),_0x4a66bf[_0x1afe04(0x232)]=_0x51d802['message'],_0x4af4b4=_0x4062d0[_0x1afe04(0x1ca)][_0x1afe04(0x21d)],_0x4062d0[_0x1afe04(0x1ca)]['current']=_0x4a66bf,_0x3bd69a[_0x1afe04(0x291)](_0x4a66bf,_0x4062d0);}let _0x23e75c,_0x363645,_0x50fc73=_0x46053b['ninjaSuppressConsole'];_0x46053b['ninjaSuppressConsole']=!0x0,_0x46053b['console']&&(_0x23e75c=_0x46053b[_0x1af0b7(0x227)]['error'],_0x363645=_0x46053b[_0x1af0b7(0x227)][_0x1af0b7(0x1e9)],_0x23e75c&&(_0x46053b[_0x1af0b7(0x227)][_0x1af0b7(0x232)]=function(){}),_0x363645&&(_0x46053b[_0x1af0b7(0x227)][_0x1af0b7(0x1e9)]=function(){}));try{try{_0xf9d778[_0x1af0b7(0x1fb)]++,_0xf9d778[_0x1af0b7(0x1ac)]&&_0xf9d778[_0x1af0b7(0x229)][_0x1af0b7(0x28e)](_0x3b959b);var _0xcb7b74,_0x1801e6,_0x1c7499,_0x1a166a,_0xfeca43=[],_0xf7f634=[],_0x12da57,_0xee3f5=this[_0x1af0b7(0x1ec)](_0x3b959b),_0x41131d=_0xee3f5==='array',_0x1a412=!0x1,_0x59ea35=_0xee3f5===_0x1af0b7(0x199),_0x30516b=this[_0x1af0b7(0x21c)](_0xee3f5),_0x1bbe50=this[_0x1af0b7(0x2a2)](_0xee3f5),_0x1de2db=_0x30516b||_0x1bbe50,_0x1e5eae={},_0x2af45a=0x0,_0x369066=!0x1,_0x4af4b4,_0x45f307=/^(([1-9]{1}[0-9]*)|0)$/;if(_0xf9d778[_0x1af0b7(0x1b2)]){if(_0x41131d){if(_0x1801e6=_0x3b959b[_0x1af0b7(0x1f7)],_0x1801e6>_0xf9d778[_0x1af0b7(0x264)]){for(_0x1c7499=0x0,_0x1a166a=_0xf9d778[_0x1af0b7(0x264)],_0xcb7b74=_0x1c7499;_0xcb7b74<_0x1a166a;_0xcb7b74++)_0xf7f634[_0x1af0b7(0x28e)](_0x3bd69a['_addProperty'](_0xfeca43,_0x3b959b,_0xee3f5,_0xcb7b74,_0xf9d778));_0xae9d3b[_0x1af0b7(0x23f)]=!0x0;}else{for(_0x1c7499=0x0,_0x1a166a=_0x1801e6,_0xcb7b74=_0x1c7499;_0xcb7b74<_0x1a166a;_0xcb7b74++)_0xf7f634[_0x1af0b7(0x28e)](_0x3bd69a[_0x1af0b7(0x266)](_0xfeca43,_0x3b959b,_0xee3f5,_0xcb7b74,_0xf9d778));}_0xf9d778[_0x1af0b7(0x1ce)]+=_0xf7f634[_0x1af0b7(0x1f7)];}if(!(_0xee3f5===_0x1af0b7(0x19d)||_0xee3f5===_0x1af0b7(0x273))&&!_0x30516b&&_0xee3f5!==_0x1af0b7(0x1b6)&&_0xee3f5!==_0x1af0b7(0x234)&&_0xee3f5!=='bigint'){var _0x2e7dfd=_0x5d8962[_0x1af0b7(0x259)]||_0xf9d778['props'];if(this[_0x1af0b7(0x1e3)](_0x3b959b)?(_0xcb7b74=0x0,_0x3b959b[_0x1af0b7(0x20c)](function(_0x940011){var _0x34a06c=_0x1af0b7;if(_0x2af45a++,_0xf9d778[_0x34a06c(0x1ce)]++,_0x2af45a>_0x2e7dfd){_0x369066=!0x0;return;}if(!_0xf9d778[_0x34a06c(0x204)]&&_0xf9d778[_0x34a06c(0x1ac)]&&_0xf9d778[_0x34a06c(0x1ce)]>_0xf9d778[_0x34a06c(0x216)]){_0x369066=!0x0;return;}_0xf7f634[_0x34a06c(0x28e)](_0x3bd69a[_0x34a06c(0x266)](_0xfeca43,_0x3b959b,'Set',_0xcb7b74++,_0xf9d778,function(_0x5ef5d0){return function(){return _0x5ef5d0;};}(_0x940011)));})):this['_isMap'](_0x3b959b)&&_0x3b959b[_0x1af0b7(0x20c)](function(_0xbf07ed,_0x3b0f1c){var _0x328d88=_0x1af0b7;if(_0x2af45a++,_0xf9d778[_0x328d88(0x1ce)]++,_0x2af45a>_0x2e7dfd){_0x369066=!0x0;return;}if(!_0xf9d778[_0x328d88(0x204)]&&_0xf9d778['autoExpand']&&_0xf9d778['autoExpandPropertyCount']>_0xf9d778[_0x328d88(0x216)]){_0x369066=!0x0;return;}var _0x2667b1=_0x3b0f1c[_0x328d88(0x197)]();_0x2667b1[_0x328d88(0x1f7)]>0x64&&(_0x2667b1=_0x2667b1[_0x328d88(0x27f)](0x0,0x64)+'...'),_0xf7f634['push'](_0x3bd69a[_0x328d88(0x266)](_0xfeca43,_0x3b959b,_0x328d88(0x22b),_0x2667b1,_0xf9d778,function(_0x3e08de){return function(){return _0x3e08de;};}(_0xbf07ed)));}),!_0x1a412){try{for(_0x12da57 in _0x3b959b)if(!(_0x41131d&&_0x45f307['test'](_0x12da57))&&!this[_0x1af0b7(0x1d3)](_0x3b959b,_0x12da57,_0xf9d778)){if(_0x2af45a++,_0xf9d778[_0x1af0b7(0x1ce)]++,_0x2af45a>_0x2e7dfd){_0x369066=!0x0;break;}if(!_0xf9d778['isExpressionToEvaluate']&&_0xf9d778[_0x1af0b7(0x1ac)]&&_0xf9d778[_0x1af0b7(0x1ce)]>_0xf9d778['autoExpandLimit']){_0x369066=!0x0;break;}_0xf7f634['push'](_0x3bd69a[_0x1af0b7(0x245)](_0xfeca43,_0x1e5eae,_0x3b959b,_0xee3f5,_0x12da57,_0xf9d778));}}catch{}if(_0x1e5eae[_0x1af0b7(0x293)]=!0x0,_0x59ea35&&(_0x1e5eae[_0x1af0b7(0x21a)]=!0x0),!_0x369066){var _0x1c50b2=[]['concat'](this['_getOwnPropertyNames'](_0x3b959b))[_0x1af0b7(0x257)](this[_0x1af0b7(0x1f6)](_0x3b959b));for(_0xcb7b74=0x0,_0x1801e6=_0x1c50b2[_0x1af0b7(0x1f7)];_0xcb7b74<_0x1801e6;_0xcb7b74++)if(_0x12da57=_0x1c50b2[_0xcb7b74],!(_0x41131d&&_0x45f307[_0x1af0b7(0x26d)](_0x12da57['toString']()))&&!this[_0x1af0b7(0x1d3)](_0x3b959b,_0x12da57,_0xf9d778)&&!_0x1e5eae[typeof _0x12da57!=_0x1af0b7(0x1ff)?_0x1af0b7(0x1c1)+_0x12da57[_0x1af0b7(0x197)]():_0x12da57]){if(_0x2af45a++,_0xf9d778[_0x1af0b7(0x1ce)]++,_0x2af45a>_0x2e7dfd){_0x369066=!0x0;break;}if(!_0xf9d778['isExpressionToEvaluate']&&_0xf9d778[_0x1af0b7(0x1ac)]&&_0xf9d778[_0x1af0b7(0x1ce)]>_0xf9d778[_0x1af0b7(0x216)]){_0x369066=!0x0;break;}_0xf7f634[_0x1af0b7(0x28e)](_0x3bd69a[_0x1af0b7(0x245)](_0xfeca43,_0x1e5eae,_0x3b959b,_0xee3f5,_0x12da57,_0xf9d778));}}}}}if(_0xae9d3b['type']=_0xee3f5,_0x1de2db?(_0xae9d3b['value']=_0x3b959b[_0x1af0b7(0x26f)](),this[_0x1af0b7(0x27e)](_0xee3f5,_0xae9d3b,_0xf9d778,_0x5d8962)):_0xee3f5===_0x1af0b7(0x286)?_0xae9d3b['value']=this[_0x1af0b7(0x25c)][_0x1af0b7(0x215)](_0x3b959b):_0xee3f5===_0x1af0b7(0x278)?_0xae9d3b[_0x1af0b7(0x192)]=_0x3b959b[_0x1af0b7(0x197)]():_0xee3f5===_0x1af0b7(0x1e2)?_0xae9d3b[_0x1af0b7(0x192)]=this[_0x1af0b7(0x299)][_0x1af0b7(0x215)](_0x3b959b):_0xee3f5==='symbol'&&this[_0x1af0b7(0x212)]?_0xae9d3b['value']=this[_0x1af0b7(0x212)]['prototype'][_0x1af0b7(0x197)][_0x1af0b7(0x215)](_0x3b959b):!_0xf9d778['depth']&&!(_0xee3f5===_0x1af0b7(0x19d)||_0xee3f5===_0x1af0b7(0x273))&&(delete _0xae9d3b['value'],_0xae9d3b[_0x1af0b7(0x22c)]=!0x0),_0x369066&&(_0xae9d3b[_0x1af0b7(0x2a1)]=!0x0),_0x4af4b4=_0xf9d778['node'][_0x1af0b7(0x21d)],_0xf9d778['node']['current']=_0xae9d3b,this[_0x1af0b7(0x291)](_0xae9d3b,_0xf9d778),_0xf7f634[_0x1af0b7(0x1f7)]){for(_0xcb7b74=0x0,_0x1801e6=_0xf7f634[_0x1af0b7(0x1f7)];_0xcb7b74<_0x1801e6;_0xcb7b74++)_0xf7f634[_0xcb7b74](_0xcb7b74);}_0xfeca43[_0x1af0b7(0x1f7)]&&(_0xae9d3b['props']=_0xfeca43);}catch(_0x14a0f5){_0x2f6616(_0x14a0f5,_0xae9d3b,_0xf9d778);}this[_0x1af0b7(0x258)](_0x3b959b,_0xae9d3b),this[_0x1af0b7(0x1b8)](_0xae9d3b,_0xf9d778),_0xf9d778[_0x1af0b7(0x1ca)][_0x1af0b7(0x21d)]=_0x4af4b4,_0xf9d778[_0x1af0b7(0x1fb)]--,_0xf9d778['autoExpand']=_0x30a1e1,_0xf9d778['autoExpand']&&_0xf9d778[_0x1af0b7(0x229)]['pop']();}finally{_0x23e75c&&(_0x46053b[_0x1af0b7(0x227)][_0x1af0b7(0x232)]=_0x23e75c),_0x363645&&(_0x46053b[_0x1af0b7(0x227)][_0x1af0b7(0x1e9)]=_0x363645),_0x46053b[_0x1af0b7(0x240)]=_0x50fc73;}return _0xae9d3b;},_0x1400da[_0x480028(0x22e)][_0x480028(0x1f6)]=function(_0xc6b0db){var _0x8ee234=_0x480028;return Object[_0x8ee234(0x21b)]?Object[_0x8ee234(0x21b)](_0xc6b0db):[];},_0x1400da[_0x480028(0x22e)][_0x480028(0x1e3)]=function(_0x792a85){var _0x2b52c0=_0x480028;return!!(_0x792a85&&_0x46053b[_0x2b52c0(0x196)]&&this[_0x2b52c0(0x1b0)](_0x792a85)==='[object\\x20Set]'&&_0x792a85[_0x2b52c0(0x20c)]);},_0x1400da[_0x480028(0x22e)][_0x480028(0x1d3)]=function(_0x4a271f,_0x163407,_0x1dcc83){var _0x5d94e3=_0x480028;if(!_0x1dcc83[_0x5d94e3(0x1f1)]){let _0x41be38=this[_0x5d94e3(0x250)](_0x4a271f,_0x163407);if(_0x41be38&&_0x41be38['get'])return!0x0;}return _0x1dcc83[_0x5d94e3(0x203)]?typeof _0x4a271f[_0x163407]==_0x5d94e3(0x199):!0x1;},_0x1400da[_0x480028(0x22e)][_0x480028(0x1ec)]=function(_0x5b1982){var _0x348856=_0x480028,_0x5df905='';return _0x5df905=typeof _0x5b1982,_0x5df905===_0x348856(0x1d2)?this['_objectToString'](_0x5b1982)===_0x348856(0x1d7)?_0x5df905='array':this[_0x348856(0x1b0)](_0x5b1982)===_0x348856(0x25b)?_0x5df905=_0x348856(0x286):this[_0x348856(0x1b0)](_0x5b1982)===_0x348856(0x1f5)?_0x5df905=_0x348856(0x278):_0x5b1982===null?_0x5df905='null':_0x5b1982[_0x348856(0x1fe)]&&(_0x5df905=_0x5b1982[_0x348856(0x1fe)]['name']||_0x5df905):_0x5df905==='undefined'&&this[_0x348856(0x1c2)]&&_0x5b1982 instanceof this[_0x348856(0x1c2)]&&(_0x5df905=_0x348856(0x249)),_0x5df905;},_0x1400da[_0x480028(0x22e)]['_objectToString']=function(_0x33c8f9){var _0x298b38=_0x480028;return Object[_0x298b38(0x22e)][_0x298b38(0x197)][_0x298b38(0x215)](_0x33c8f9);},_0x1400da[_0x480028(0x22e)][_0x480028(0x21c)]=function(_0x6e0a99){var _0xdaf6e6=_0x480028;return _0x6e0a99==='boolean'||_0x6e0a99===_0xdaf6e6(0x210)||_0x6e0a99===_0xdaf6e6(0x1a1);},_0x1400da['prototype'][_0x480028(0x2a2)]=function(_0x25c3d1){var _0x4e3637=_0x480028;return _0x25c3d1===_0x4e3637(0x280)||_0x25c3d1===_0x4e3637(0x1b6)||_0x25c3d1===_0x4e3637(0x1e0);},_0x1400da['prototype'][_0x480028(0x266)]=function(_0x2fb8d2,_0x284cf7,_0x51f19d,_0x36016c,_0x7ffd25,_0x2a9ce7){var _0x4a4c41=this;return function(_0x24016b){var _0x3598e1=_0x2f7a,_0x4409c5=_0x7ffd25['node'][_0x3598e1(0x21d)],_0x213789=_0x7ffd25[_0x3598e1(0x1ca)]['index'],_0x5d95fa=_0x7ffd25[_0x3598e1(0x1ca)][_0x3598e1(0x1f3)];_0x7ffd25[_0x3598e1(0x1ca)]['parent']=_0x4409c5,_0x7ffd25[_0x3598e1(0x1ca)][_0x3598e1(0x207)]=typeof _0x36016c=='number'?_0x36016c:_0x24016b,_0x2fb8d2[_0x3598e1(0x28e)](_0x4a4c41['_property'](_0x284cf7,_0x51f19d,_0x36016c,_0x7ffd25,_0x2a9ce7)),_0x7ffd25[_0x3598e1(0x1ca)][_0x3598e1(0x1f3)]=_0x5d95fa,_0x7ffd25['node'][_0x3598e1(0x207)]=_0x213789;};},_0x1400da[_0x480028(0x22e)]['_addObjectProperty']=function(_0x464801,_0x147b19,_0x21c8c8,_0x440eaa,_0x172cc8,_0x395403,_0x2bed52){var _0x22c5a8=_0x480028,_0x4c6cc6=this;return _0x147b19[typeof _0x172cc8!=_0x22c5a8(0x1ff)?'_p_'+_0x172cc8[_0x22c5a8(0x197)]():_0x172cc8]=!0x0,function(_0x5959d5){var _0x5d34b6=_0x22c5a8,_0x9ec58d=_0x395403[_0x5d34b6(0x1ca)][_0x5d34b6(0x21d)],_0x5bf31d=_0x395403[_0x5d34b6(0x1ca)][_0x5d34b6(0x207)],_0x4c6c2e=_0x395403['node']['parent'];_0x395403[_0x5d34b6(0x1ca)][_0x5d34b6(0x1f3)]=_0x9ec58d,_0x395403[_0x5d34b6(0x1ca)][_0x5d34b6(0x207)]=_0x5959d5,_0x464801[_0x5d34b6(0x28e)](_0x4c6cc6['_property'](_0x21c8c8,_0x440eaa,_0x172cc8,_0x395403,_0x2bed52)),_0x395403[_0x5d34b6(0x1ca)][_0x5d34b6(0x1f3)]=_0x4c6c2e,_0x395403[_0x5d34b6(0x1ca)][_0x5d34b6(0x207)]=_0x5bf31d;};},_0x1400da[_0x480028(0x22e)][_0x480028(0x288)]=function(_0x11a801,_0x23b867,_0x4ead03,_0x584d23,_0x3da8e5){var _0xefecc7=_0x480028,_0x2b5d31=this;_0x3da8e5||(_0x3da8e5=function(_0x44ce3e,_0x136b77){return _0x44ce3e[_0x136b77];});var _0x179bef=_0x4ead03[_0xefecc7(0x197)](),_0x5d1ccf=_0x584d23[_0xefecc7(0x1bf)]||{},_0x55a6cf=_0x584d23[_0xefecc7(0x1b2)],_0x4bc4ca=_0x584d23[_0xefecc7(0x204)];try{var _0x5c1cad=this[_0xefecc7(0x1ab)](_0x11a801),_0x97fd7f=_0x179bef;_0x5c1cad&&_0x97fd7f[0x0]==='\\x27'&&(_0x97fd7f=_0x97fd7f[_0xefecc7(0x2a0)](0x1,_0x97fd7f['length']-0x2));var _0x508636=_0x584d23[_0xefecc7(0x1bf)]=_0x5d1ccf['_p_'+_0x97fd7f];_0x508636&&(_0x584d23[_0xefecc7(0x1b2)]=_0x584d23['depth']+0x1),_0x584d23[_0xefecc7(0x204)]=!!_0x508636;var _0x46e697=typeof _0x4ead03==_0xefecc7(0x1ff),_0x3d6921={'name':_0x46e697||_0x5c1cad?_0x179bef:this[_0xefecc7(0x1a8)](_0x179bef)};if(_0x46e697&&(_0x3d6921[_0xefecc7(0x1ff)]=!0x0),!(_0x23b867===_0xefecc7(0x1ee)||_0x23b867===_0xefecc7(0x283))){var _0x2bb9ae=this[_0xefecc7(0x250)](_0x11a801,_0x4ead03);if(_0x2bb9ae&&(_0x2bb9ae[_0xefecc7(0x274)]&&(_0x3d6921[_0xefecc7(0x213)]=!0x0),_0x2bb9ae[_0xefecc7(0x20e)]&&!_0x508636&&!_0x584d23[_0xefecc7(0x1f1)]))return _0x3d6921[_0xefecc7(0x1c6)]=!0x0,this[_0xefecc7(0x29d)](_0x3d6921,_0x584d23),_0x3d6921;}var _0x289f3d;try{_0x289f3d=_0x3da8e5(_0x11a801,_0x4ead03);}catch(_0x4d65b1){return _0x3d6921={'name':_0x179bef,'type':_0xefecc7(0x220),'error':_0x4d65b1[_0xefecc7(0x1f2)]},this[_0xefecc7(0x29d)](_0x3d6921,_0x584d23),_0x3d6921;}var _0x80fc0e=this[_0xefecc7(0x1ec)](_0x289f3d),_0x2aa496=this[_0xefecc7(0x21c)](_0x80fc0e);if(_0x3d6921[_0xefecc7(0x2a3)]=_0x80fc0e,_0x2aa496)this['_processTreeNodeResult'](_0x3d6921,_0x584d23,_0x289f3d,function(){var _0x1f2566=_0xefecc7;_0x3d6921[_0x1f2566(0x192)]=_0x289f3d[_0x1f2566(0x26f)](),!_0x508636&&_0x2b5d31[_0x1f2566(0x27e)](_0x80fc0e,_0x3d6921,_0x584d23,{});});else{var _0x1b75d3=_0x584d23[_0xefecc7(0x1ac)]&&_0x584d23[_0xefecc7(0x1fb)]<_0x584d23[_0xefecc7(0x1cc)]&&_0x584d23[_0xefecc7(0x229)][_0xefecc7(0x25a)](_0x289f3d)<0x0&&_0x80fc0e!==_0xefecc7(0x199)&&_0x584d23[_0xefecc7(0x1ce)]<_0x584d23[_0xefecc7(0x216)];_0x1b75d3||_0x584d23['level']<_0x55a6cf||_0x508636?this[_0xefecc7(0x243)](_0x3d6921,_0x289f3d,_0x584d23,_0x508636||{}):this['_processTreeNodeResult'](_0x3d6921,_0x584d23,_0x289f3d,function(){var _0x31859a=_0xefecc7;_0x80fc0e===_0x31859a(0x19d)||_0x80fc0e===_0x31859a(0x273)||(delete _0x3d6921['value'],_0x3d6921['capped']=!0x0);});}return _0x3d6921;}finally{_0x584d23[_0xefecc7(0x1bf)]=_0x5d1ccf,_0x584d23[_0xefecc7(0x1b2)]=_0x55a6cf,_0x584d23['isExpressionToEvaluate']=_0x4bc4ca;}},_0x1400da[_0x480028(0x22e)]['_capIfString']=function(_0x56cfc8,_0x4b73c9,_0x5beda9,_0x5ba5ab){var _0x2dacae=_0x480028,_0x419656=_0x5ba5ab[_0x2dacae(0x24c)]||_0x5beda9[_0x2dacae(0x24c)];if((_0x56cfc8==='string'||_0x56cfc8===_0x2dacae(0x1b6))&&_0x4b73c9[_0x2dacae(0x192)]){let _0x3dd19e=_0x4b73c9[_0x2dacae(0x192)][_0x2dacae(0x1f7)];_0x5beda9['allStrLength']+=_0x3dd19e,_0x5beda9[_0x2dacae(0x263)]>_0x5beda9[_0x2dacae(0x23d)]?(_0x4b73c9[_0x2dacae(0x22c)]='',delete _0x4b73c9[_0x2dacae(0x192)]):_0x3dd19e>_0x419656&&(_0x4b73c9[_0x2dacae(0x22c)]=_0x4b73c9[_0x2dacae(0x192)][_0x2dacae(0x2a0)](0x0,_0x419656),delete _0x4b73c9[_0x2dacae(0x192)]);}},_0x1400da['prototype']['_isMap']=function(_0x5e3502){var _0x1a0c00=_0x480028;return!!(_0x5e3502&&_0x46053b[_0x1a0c00(0x22b)]&&this[_0x1a0c00(0x1b0)](_0x5e3502)===_0x1a0c00(0x1bb)&&_0x5e3502['forEach']);},_0x1400da[_0x480028(0x22e)][_0x480028(0x1a8)]=function(_0x21eee5){var _0x10b1b5=_0x480028;if(_0x21eee5['match'](/^\\d+$/))return _0x21eee5;var _0x247b29;try{_0x247b29=JSON['stringify'](''+_0x21eee5);}catch{_0x247b29='\\x22'+this[_0x10b1b5(0x1b0)](_0x21eee5)+'\\x22';}return _0x247b29[_0x10b1b5(0x241)](/^"([a-zA-Z_][a-zA-Z_0-9]*)"$/)?_0x247b29=_0x247b29[_0x10b1b5(0x2a0)](0x1,_0x247b29[_0x10b1b5(0x1f7)]-0x2):_0x247b29=_0x247b29[_0x10b1b5(0x1c4)](/'/g,'\\x5c\\x27')[_0x10b1b5(0x1c4)](/\\\\"/g,'\\x22')[_0x10b1b5(0x1c4)](/(^"|"$)/g,'\\x27'),_0x247b29;},_0x1400da[_0x480028(0x22e)]['_processTreeNodeResult']=function(_0x18c46a,_0x2d2c24,_0x46f959,_0x315ae0){var _0x3489c0=_0x480028;this[_0x3489c0(0x291)](_0x18c46a,_0x2d2c24),_0x315ae0&&_0x315ae0(),this['_additionalMetadata'](_0x46f959,_0x18c46a),this[_0x3489c0(0x1b8)](_0x18c46a,_0x2d2c24);},_0x1400da['prototype'][_0x480028(0x291)]=function(_0x2d9a6b,_0x4d2640){var _0x5c1f08=_0x480028;this[_0x5c1f08(0x22f)](_0x2d9a6b,_0x4d2640),this['_setNodeQueryPath'](_0x2d9a6b,_0x4d2640),this[_0x5c1f08(0x28c)](_0x2d9a6b,_0x4d2640),this[_0x5c1f08(0x26a)](_0x2d9a6b,_0x4d2640);},_0x1400da[_0x480028(0x22e)][_0x480028(0x22f)]=function(_0x579dda,_0x37f488){},_0x1400da[_0x480028(0x22e)][_0x480028(0x254)]=function(_0x540111,_0x55c721){},_0x1400da[_0x480028(0x22e)]['_setNodeLabel']=function(_0x396e3d,_0x43e43f){},_0x1400da[_0x480028(0x22e)]['_isUndefined']=function(_0x3a8caa){return _0x3a8caa===this['_undefined'];},_0x1400da[_0x480028(0x22e)][_0x480028(0x1b8)]=function(_0x1d9bf2,_0x2d8bc1){var _0x5f155c=_0x480028;this[_0x5f155c(0x251)](_0x1d9bf2,_0x2d8bc1),this['_setNodeExpandableState'](_0x1d9bf2),_0x2d8bc1[_0x5f155c(0x221)]&&this[_0x5f155c(0x1cb)](_0x1d9bf2),this[_0x5f155c(0x1e6)](_0x1d9bf2,_0x2d8bc1),this[_0x5f155c(0x22a)](_0x1d9bf2,_0x2d8bc1),this['_cleanNode'](_0x1d9bf2);},_0x1400da['prototype'][_0x480028(0x258)]=function(_0x459db0,_0x2cb720){var _0x482037=_0x480028;try{_0x459db0&&typeof _0x459db0[_0x482037(0x1f7)]==_0x482037(0x1a1)&&(_0x2cb720[_0x482037(0x1f7)]=_0x459db0['length']);}catch{}if(_0x2cb720[_0x482037(0x2a3)]===_0x482037(0x1a1)||_0x2cb720[_0x482037(0x2a3)]===_0x482037(0x1e0)){if(isNaN(_0x2cb720[_0x482037(0x192)]))_0x2cb720[_0x482037(0x25e)]=!0x0,delete _0x2cb720[_0x482037(0x192)];else switch(_0x2cb720[_0x482037(0x192)]){case Number[_0x482037(0x29b)]:_0x2cb720[_0x482037(0x270)]=!0x0,delete _0x2cb720[_0x482037(0x192)];break;case Number[_0x482037(0x1f9)]:_0x2cb720[_0x482037(0x19e)]=!0x0,delete _0x2cb720[_0x482037(0x192)];break;case 0x0:this[_0x482037(0x298)](_0x2cb720[_0x482037(0x192)])&&(_0x2cb720[_0x482037(0x1de)]=!0x0);break;}}else _0x2cb720[_0x482037(0x2a3)]===_0x482037(0x199)&&typeof _0x459db0['name']=='string'&&_0x459db0[_0x482037(0x1da)]&&_0x2cb720[_0x482037(0x1da)]&&_0x459db0[_0x482037(0x1da)]!==_0x2cb720[_0x482037(0x1da)]&&(_0x2cb720[_0x482037(0x1e1)]=_0x459db0['name']);},_0x1400da[_0x480028(0x22e)][_0x480028(0x298)]=function(_0x5be350){var _0x418078=_0x480028;return 0x1/_0x5be350===Number[_0x418078(0x1f9)];},_0x1400da['prototype'][_0x480028(0x1cb)]=function(_0x544bf6){var _0x431e54=_0x480028;!_0x544bf6[_0x431e54(0x259)]||!_0x544bf6[_0x431e54(0x259)][_0x431e54(0x1f7)]||_0x544bf6[_0x431e54(0x2a3)]===_0x431e54(0x1ee)||_0x544bf6[_0x431e54(0x2a3)]==='Map'||_0x544bf6[_0x431e54(0x2a3)]==='Set'||_0x544bf6[_0x431e54(0x259)][_0x431e54(0x198)](function(_0x1bb89c,_0x209369){var _0x51b6e5=_0x431e54,_0x38e890=_0x1bb89c[_0x51b6e5(0x1da)][_0x51b6e5(0x191)](),_0x4322f8=_0x209369[_0x51b6e5(0x1da)]['toLowerCase']();return _0x38e890<_0x4322f8?-0x1:_0x38e890>_0x4322f8?0x1:0x0;});},_0x1400da[_0x480028(0x22e)]['_addFunctionsNode']=function(_0x1dc2dc,_0x18c9c5){var _0xe630b0=_0x480028;if(!(_0x18c9c5['noFunctions']||!_0x1dc2dc[_0xe630b0(0x259)]||!_0x1dc2dc[_0xe630b0(0x259)]['length'])){for(var _0x2c6ae9=[],_0x1e6a8a=[],_0x158590=0x0,_0x331e72=_0x1dc2dc[_0xe630b0(0x259)]['length'];_0x158590<_0x331e72;_0x158590++){var _0x72c9eb=_0x1dc2dc[_0xe630b0(0x259)][_0x158590];_0x72c9eb['type']===_0xe630b0(0x199)?_0x2c6ae9['push'](_0x72c9eb):_0x1e6a8a[_0xe630b0(0x28e)](_0x72c9eb);}if(!(!_0x1e6a8a[_0xe630b0(0x1f7)]||_0x2c6ae9[_0xe630b0(0x1f7)]<=0x1)){_0x1dc2dc[_0xe630b0(0x259)]=_0x1e6a8a;var _0x26cc09={'functionsNode':!0x0,'props':_0x2c6ae9};this['_setNodeId'](_0x26cc09,_0x18c9c5),this['_setNodeLabel'](_0x26cc09,_0x18c9c5),this['_setNodeExpandableState'](_0x26cc09),this[_0xe630b0(0x26a)](_0x26cc09,_0x18c9c5),_0x26cc09['id']+='\\x20f',_0x1dc2dc[_0xe630b0(0x259)][_0xe630b0(0x1a7)](_0x26cc09);}}},_0x1400da[_0x480028(0x22e)][_0x480028(0x22a)]=function(_0x2f4a31,_0x1bc775){},_0x1400da['prototype'][_0x480028(0x1ae)]=function(_0x47f217){},_0x1400da[_0x480028(0x22e)][_0x480028(0x1c8)]=function(_0x15baaf){var _0xe0676b=_0x480028;return Array[_0xe0676b(0x1bd)](_0x15baaf)||typeof _0x15baaf=='object'&&this[_0xe0676b(0x1b0)](_0x15baaf)===_0xe0676b(0x1d7);},_0x1400da['prototype'][_0x480028(0x26a)]=function(_0x213ebd,_0x31ed2b){},_0x1400da[_0x480028(0x22e)][_0x480028(0x297)]=function(_0x308675){var _0x5347ac=_0x480028;delete _0x308675[_0x5347ac(0x24e)],delete _0x308675[_0x5347ac(0x214)],delete _0x308675[_0x5347ac(0x1e7)];},_0x1400da[_0x480028(0x22e)][_0x480028(0x28c)]=function(_0x2b6560,_0x505990){};let _0x51d18e=new _0x1400da(),_0x23ed0f={'props':_0x15b25f[_0x480028(0x200)][_0x480028(0x259)]||0x64,'elements':_0x15b25f[_0x480028(0x200)][_0x480028(0x264)]||0x64,'strLength':_0x15b25f[_0x480028(0x200)][_0x480028(0x24c)]||0x400*0x32,'totalStrLength':_0x15b25f['defaultLimits'][_0x480028(0x23d)]||0x400*0x32,'autoExpandLimit':_0x15b25f[_0x480028(0x200)][_0x480028(0x216)]||0x1388,'autoExpandMaxDepth':_0x15b25f[_0x480028(0x200)]['autoExpandMaxDepth']||0xa},_0x549524={'props':_0x15b25f[_0x480028(0x201)]['props']||0x5,'elements':_0x15b25f[_0x480028(0x201)][_0x480028(0x264)]||0x5,'strLength':_0x15b25f[_0x480028(0x201)][_0x480028(0x24c)]||0x100,'totalStrLength':_0x15b25f[_0x480028(0x201)][_0x480028(0x23d)]||0x100*0x3,'autoExpandLimit':_0x15b25f['reducedLimits'][_0x480028(0x216)]||0x1e,'autoExpandMaxDepth':_0x15b25f['reducedLimits']['autoExpandMaxDepth']||0x2};if(_0x5405c3){let _0x154f80=_0x51d18e[_0x480028(0x243)][_0x480028(0x24a)](_0x51d18e);_0x51d18e[_0x480028(0x243)]=function(_0x3b1a73,_0x1ceaea,_0x2bd099,_0x479901){return _0x154f80(_0x3b1a73,_0x5405c3(_0x1ceaea),_0x2bd099,_0x479901);};}function _0x2d37d0(_0x8fd9ea,_0x1de5ce,_0x5df750,_0x237861,_0x13ca42,_0x15e851){var _0x37940d=_0x480028;let _0x1d7e1a,_0x496f44;try{_0x496f44=_0x27e285(),_0x1d7e1a=_0x1ec023[_0x1de5ce],!_0x1d7e1a||_0x496f44-_0x1d7e1a['ts']>_0x597238[_0x37940d(0x202)]['resetWhenQuietMs']&&_0x1d7e1a[_0x37940d(0x1c3)]&&_0x1d7e1a['time']/_0x1d7e1a[_0x37940d(0x1c3)]<_0x597238['perLogpoint'][_0x37940d(0x222)]?(_0x1ec023[_0x1de5ce]=_0x1d7e1a={'count':0x0,'time':0x0,'ts':_0x496f44},_0x1ec023[_0x37940d(0x1fa)]={}):_0x496f44-_0x1ec023[_0x37940d(0x1fa)]['ts']>_0x597238[_0x37940d(0x20d)][_0x37940d(0x26b)]&&_0x1ec023[_0x37940d(0x1fa)][_0x37940d(0x1c3)]&&_0x1ec023[_0x37940d(0x1fa)][_0x37940d(0x26c)]/_0x1ec023[_0x37940d(0x1fa)][_0x37940d(0x1c3)]<_0x597238[_0x37940d(0x20d)]['resetOnProcessingTimeAverageMs']&&(_0x1ec023[_0x37940d(0x1fa)]={});let _0x4951a0=[],_0x3e9f7a=_0x1d7e1a[_0x37940d(0x1b3)]||_0x1ec023[_0x37940d(0x1fa)][_0x37940d(0x1b3)]?_0x549524:_0x23ed0f,_0x2738c8=_0x3a29a5=>{var _0x23306f=_0x37940d;let _0x4f1fae={};return _0x4f1fae[_0x23306f(0x259)]=_0x3a29a5[_0x23306f(0x259)],_0x4f1fae[_0x23306f(0x264)]=_0x3a29a5['elements'],_0x4f1fae['strLength']=_0x3a29a5['strLength'],_0x4f1fae[_0x23306f(0x23d)]=_0x3a29a5[_0x23306f(0x23d)],_0x4f1fae[_0x23306f(0x216)]=_0x3a29a5[_0x23306f(0x216)],_0x4f1fae[_0x23306f(0x1cc)]=_0x3a29a5['autoExpandMaxDepth'],_0x4f1fae[_0x23306f(0x221)]=!0x1,_0x4f1fae[_0x23306f(0x203)]=!_0x3c6834,_0x4f1fae[_0x23306f(0x1b2)]=0x1,_0x4f1fae[_0x23306f(0x1fb)]=0x0,_0x4f1fae[_0x23306f(0x236)]=_0x23306f(0x1e5),_0x4f1fae[_0x23306f(0x248)]=_0x23306f(0x225),_0x4f1fae[_0x23306f(0x1ac)]=!0x0,_0x4f1fae[_0x23306f(0x229)]=[],_0x4f1fae[_0x23306f(0x1ce)]=0x0,_0x4f1fae[_0x23306f(0x1f1)]=_0x15b25f[_0x23306f(0x1f1)],_0x4f1fae[_0x23306f(0x263)]=0x0,_0x4f1fae['node']={'current':void 0x0,'parent':void 0x0,'index':0x0},_0x4f1fae;};for(var _0x4b2e97=0x0;_0x4b2e97<_0x13ca42[_0x37940d(0x1f7)];_0x4b2e97++)_0x4951a0[_0x37940d(0x28e)](_0x51d18e['serialize']({'timeNode':_0x8fd9ea===_0x37940d(0x26c)||void 0x0},_0x13ca42[_0x4b2e97],_0x2738c8(_0x3e9f7a),{}));if(_0x8fd9ea===_0x37940d(0x1c9)||_0x8fd9ea===_0x37940d(0x232)){let _0x346c79=Error['stackTraceLimit'];try{Error['stackTraceLimit']=0x1/0x0,_0x4951a0[_0x37940d(0x28e)](_0x51d18e[_0x37940d(0x243)]({'stackNode':!0x0},new Error()[_0x37940d(0x28d)],_0x2738c8(_0x3e9f7a),{'strLength':0x1/0x0}));}finally{Error[_0x37940d(0x235)]=_0x346c79;}}return{'method':_0x37940d(0x195),'version':_0x48c184,'args':[{'ts':_0x5df750,'session':_0x237861,'args':_0x4951a0,'id':_0x1de5ce,'context':_0x15e851}]};}catch(_0x51cc7b){return{'method':_0x37940d(0x195),'version':_0x48c184,'args':[{'ts':_0x5df750,'session':_0x237861,'args':[{'type':_0x37940d(0x220),'error':_0x51cc7b&&_0x51cc7b[_0x37940d(0x1f2)]}],'id':_0x1de5ce,'context':_0x15e851}]};}finally{try{if(_0x1d7e1a&&_0x496f44){let _0xc715a7=_0x27e285();_0x1d7e1a[_0x37940d(0x1c3)]++,_0x1d7e1a['time']+=_0x2ce284(_0x496f44,_0xc715a7),_0x1d7e1a['ts']=_0xc715a7,_0x1ec023[_0x37940d(0x1fa)]['count']++,_0x1ec023[_0x37940d(0x1fa)][_0x37940d(0x26c)]+=_0x2ce284(_0x496f44,_0xc715a7),_0x1ec023[_0x37940d(0x1fa)]['ts']=_0xc715a7,(_0x1d7e1a[_0x37940d(0x1c3)]>_0x597238[_0x37940d(0x202)][_0x37940d(0x1ed)]||_0x1d7e1a[_0x37940d(0x26c)]>_0x597238[_0x37940d(0x202)][_0x37940d(0x205)])&&(_0x1d7e1a[_0x37940d(0x1b3)]=!0x0),(_0x1ec023[_0x37940d(0x1fa)][_0x37940d(0x1c3)]>_0x597238[_0x37940d(0x20d)][_0x37940d(0x1ed)]||_0x1ec023['hits'][_0x37940d(0x26c)]>_0x597238[_0x37940d(0x20d)]['reduceOnAccumulatedProcessingTimeMs'])&&(_0x1ec023[_0x37940d(0x1fa)][_0x37940d(0x1b3)]=!0x0);}}catch{}}}return _0x2d37d0;}function G(_0x492fe0){var _0x3bdc86=_0x195204;if(_0x492fe0&&typeof _0x492fe0==_0x3bdc86(0x1d2)&&_0x492fe0[_0x3bdc86(0x1fe)])switch(_0x492fe0['constructor'][_0x3bdc86(0x1da)]){case'Promise':return _0x492fe0[_0x3bdc86(0x262)](Symbol[_0x3bdc86(0x1e8)])?Promise[_0x3bdc86(0x1af)]():_0x492fe0;case _0x3bdc86(0x267):return Promise[_0x3bdc86(0x1af)]();}return _0x492fe0;}((_0x46d90b,_0xa51ed7,_0x493f9d,_0x31570c,_0x944af7,_0x541733,_0x2b1aaa,_0x23c2d3,_0x5cba40,_0x54ce1d,_0x52d716,_0x2e9a3f)=>{var _0x4e2cb2=_0x195204;if(_0x46d90b[_0x4e2cb2(0x1b1)])return _0x46d90b[_0x4e2cb2(0x1b1)];let _0x51c83d={'consoleLog':()=>{},'consoleTrace':()=>{},'consoleTime':()=>{},'consoleTimeEnd':()=>{},'autoLog':()=>{},'autoLogMany':()=>{},'autoTraceMany':()=>{},'coverage':()=>{},'autoTrace':()=>{},'autoTime':()=>{},'autoTimeEnd':()=>{}};if(!X(_0x46d90b,_0x23c2d3,_0x944af7))return _0x46d90b[_0x4e2cb2(0x1b1)]=_0x51c83d,_0x46d90b[_0x4e2cb2(0x1b1)];let _0x5de43d=b(_0x46d90b),_0x2cd573=_0x5de43d[_0x4e2cb2(0x1b5)],_0x43ec35=_0x5de43d[_0x4e2cb2(0x296)],_0x23eba4=_0x5de43d[_0x4e2cb2(0x21e)],_0x47a525={'hits':{},'ts':{}},_0x4aa0aa=J(_0x46d90b,_0x5cba40,_0x47a525,_0x541733,_0x2e9a3f,_0x944af7===_0x4e2cb2(0x22d)?G:void 0x0),_0xa0f041=(_0x123638,_0x35288c,_0x4e7f36,_0x14382a,_0x47cfe0,_0x1f7af5)=>{var _0x22e8d7=_0x4e2cb2;let _0x94c34b=_0x46d90b['_console_ninja'];try{return _0x46d90b[_0x22e8d7(0x1b1)]=_0x51c83d,_0x4aa0aa(_0x123638,_0x35288c,_0x4e7f36,_0x14382a,_0x47cfe0,_0x1f7af5);}finally{_0x46d90b['_console_ninja']=_0x94c34b;}},_0xd643d8=_0x5ea4d9=>{_0x47a525['ts'][_0x5ea4d9]=_0x43ec35();},_0x3f21e5=(_0xa61487,_0x485802)=>{var _0x51a7f7=_0x4e2cb2;let _0x399121=_0x47a525['ts'][_0x485802];if(delete _0x47a525['ts'][_0x485802],_0x399121){let _0x8835f4=_0x2cd573(_0x399121,_0x43ec35());_0x1e263b(_0xa0f041(_0x51a7f7(0x26c),_0xa61487,_0x23eba4(),_0x2cdd94,[_0x8835f4],_0x485802));}},_0x1b6ca3=_0x49d9c0=>{var _0x218214=_0x4e2cb2,_0x2a722c;return _0x944af7==='next.js'&&_0x46d90b[_0x218214(0x1ef)]&&((_0x2a722c=_0x49d9c0==null?void 0x0:_0x49d9c0[_0x218214(0x1b9)])==null?void 0x0:_0x2a722c[_0x218214(0x1f7)])&&(_0x49d9c0[_0x218214(0x1b9)][0x0][_0x218214(0x1ef)]=_0x46d90b[_0x218214(0x1ef)]),_0x49d9c0;};_0x46d90b[_0x4e2cb2(0x1b1)]={'consoleLog':(_0x4cbee9,_0x56a708)=>{var _0x231c1a=_0x4e2cb2;_0x46d90b[_0x231c1a(0x227)][_0x231c1a(0x195)]['name']!==_0x231c1a(0x194)&&_0x1e263b(_0xa0f041(_0x231c1a(0x195),_0x4cbee9,_0x23eba4(),_0x2cdd94,_0x56a708));},'consoleTrace':(_0x1096c3,_0x970cf8)=>{var _0x87f197=_0x4e2cb2,_0x2e0797,_0x58e377;_0x46d90b[_0x87f197(0x227)][_0x87f197(0x195)]['name']!==_0x87f197(0x29e)&&((_0x58e377=(_0x2e0797=_0x46d90b[_0x87f197(0x1ad)])==null?void 0x0:_0x2e0797[_0x87f197(0x209)])!=null&&_0x58e377['node']&&(_0x46d90b['_ninjaIgnoreNextError']=!0x0),_0x1e263b(_0x1b6ca3(_0xa0f041(_0x87f197(0x1c9),_0x1096c3,_0x23eba4(),_0x2cdd94,_0x970cf8))));},'consoleError':(_0xf9c7a3,_0x2c33a5)=>{var _0x285f3a=_0x4e2cb2;_0x46d90b[_0x285f3a(0x1e4)]=!0x0,_0x1e263b(_0x1b6ca3(_0xa0f041('error',_0xf9c7a3,_0x23eba4(),_0x2cdd94,_0x2c33a5)));},'consoleTime':_0x49fcdc=>{_0xd643d8(_0x49fcdc);},'consoleTimeEnd':(_0x505a0f,_0x1f60c4)=>{_0x3f21e5(_0x1f60c4,_0x505a0f);},'autoLog':(_0x5c35cd,_0x5ac416)=>{var _0x5789f2=_0x4e2cb2;_0x1e263b(_0xa0f041(_0x5789f2(0x195),_0x5ac416,_0x23eba4(),_0x2cdd94,[_0x5c35cd]));},'autoLogMany':(_0x115ddb,_0x27f653)=>{_0x1e263b(_0xa0f041('log',_0x115ddb,_0x23eba4(),_0x2cdd94,_0x27f653));},'autoTrace':(_0x19e9d3,_0x214c77)=>{var _0x35920e=_0x4e2cb2;_0x1e263b(_0x1b6ca3(_0xa0f041(_0x35920e(0x1c9),_0x214c77,_0x23eba4(),_0x2cdd94,[_0x19e9d3])));},'autoTraceMany':(_0x3bf161,_0x40768a)=>{var _0x104e74=_0x4e2cb2;_0x1e263b(_0x1b6ca3(_0xa0f041(_0x104e74(0x1c9),_0x3bf161,_0x23eba4(),_0x2cdd94,_0x40768a)));},'autoTime':(_0x5113a9,_0x24fcdd,_0xa5feee)=>{_0xd643d8(_0xa5feee);},'autoTimeEnd':(_0x35645f,_0x3a39d6,_0x1f90b8)=>{_0x3f21e5(_0x3a39d6,_0x1f90b8);},'coverage':_0xc6a019=>{var _0x4a0e3e=_0x4e2cb2;_0x1e263b({'method':_0x4a0e3e(0x217),'version':_0x541733,'args':[{'id':_0xc6a019}]});}};let _0x1e263b=H(_0x46d90b,_0xa51ed7,_0x493f9d,_0x31570c,_0x944af7,_0x54ce1d,_0x52d716),_0x2cdd94=_0x46d90b[_0x4e2cb2(0x294)];return _0x46d90b[_0x4e2cb2(0x1b1)];})(globalThis,_0x195204(0x1bc),_0x195204(0x295),"c:\\\\Users\\\\Rashmalai\\\\.vscode\\\\extensions\\\\wallabyjs.console-ninja-1.0.549\\\\node_modules",_0x195204(0x239),_0x195204(0x28f),_0x195204(0x1b7),_0x195204(0x1aa),_0x195204(0x1cf),_0x195204(0x261),'1',_0x195204(0x1f8));`);
  } catch (e) {
  }
}
function oo_tx(i, ...v) {
  try {
    oo_cm().consoleError(i, v);
  } catch (e) {
  }
  return v;
}
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
