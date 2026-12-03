import { app as h, BrowserWindow as W, powerMonitor as X, ipcMain as D, nativeImage as H, Tray as Z, Menu as tt } from "electron";
import { execFile as et, spawn as nt } from "node:child_process";
import v from "node:fs";
import { promisify as st } from "node:util";
import { fileURLToPath as ot } from "node:url";
import d from "node:path";
const G = d.dirname(ot(import.meta.url)), at = st(et);
process.env.APP_ROOT = d.join(G, "..");
const q = process.env.VITE_DEV_SERVER_URL, ht = d.join(process.env.APP_ROOT, "dist-electron"), J = d.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = q ? d.join(process.env.APP_ROOT, "public") : J;
let i, _ = null, U = !1, x = null;
function $() {
  if (!i || i.isDestroyed()) {
    C();
    return;
  }
  i.isMinimized() && i.restore(), i.show(), i.focus();
}
let O = null;
function it(n) {
  const a = Math.max(0, Math.floor(n)), l = Math.floor(a / 3600), e = Math.floor(a % 3600 / 60), t = a % 60;
  return l > 0 ? `${l}h ${e}m` : e > 0 ? `${e}m ${t}s` : `${t}s`;
}
async function B() {
  if (!(!x || x.isDestroyed()))
    try {
      const n = /* @__PURE__ */ new Date();
      n.setHours(0, 0, 0, 0);
      const a = Math.floor(n.getTime() / 1e3), l = a + 86400, e = await N(a, l), t = _ && !_.killed ? "Tracking" : "Paused";
      x.setToolTip(
        `TraceTime (${t})
Today Uptime: ${it(e.totalOpenSeconds)}`
      );
    } catch {
    }
}
function rt() {
  const n = d.join(process.env.VITE_PUBLIC, "icon.ico"), a = d.join(process.env.VITE_PUBLIC, "icon.png"), l = v.existsSync(n) ? n : a, e = v.existsSync(l) ? H.createFromPath(l) : H.createEmpty();
  x = new Z(e), x.setToolTip("TraceTime — Today Uptime: 0s");
  const t = tt.buildFromTemplate([
    {
      label: "Open TraceTime",
      click: $
    },
    { type: "separator" },
    {
      label: "Quit TraceTime",
      click: () => {
        U = !0, h.quit();
      }
    }
  ]);
  x.setContextMenu(t), x.on("click", $), x.on("double-click", $), B(), O && clearInterval(O), O = setInterval(() => {
    B();
  }, 1e4);
}
function j() {
  if (h.isPackaged) {
    const a = h.getPath("userData"), l = d.join(process.resourcesPath, "ignored_processes.txt"), e = d.join(a, "ignored_processes.txt");
    return !v.existsSync(e) && v.existsSync(l) && v.copyFileSync(l, e), {
      trackerExe: d.join(process.resourcesPath, "tracker.exe"),
      sqliteExe: d.join(process.resourcesPath, "sqlite3.exe"),
      dbPath: d.join(a, "tracetime.db"),
      ignorePath: e,
      logPath: d.join(a, "tracker.log")
    };
  }
  const n = d.join(process.env.APP_ROOT, "track");
  return {
    trackerExe: d.join(n, "tracker.exe"),
    dbPath: d.join(n, "tracetime.db"),
    ignorePath: d.join(n, "ignored_processes.txt"),
    logPath: d.join(n, "tracker.log"),
    sqliteExe: d.join(n, "sqlite3.exe")
  };
}
function Y() {
  if (_ && !_.killed)
    return { running: !0, pid: _.pid ?? null };
  const { trackerExe: n, dbPath: a, ignorePath: l, logPath: e } = j();
  if (!v.existsSync(n))
    throw new Error(`tracker.exe not found at ${n}`);
  const t = nt(
    n,
    ["--db", a, "--ignore", l, "--log", e, "--stdin-control"],
    { windowsHide: !0, stdio: ["pipe", "pipe", "pipe"] }
  );
  _ = t;
  let s = "";
  return t.stdout.setEncoding("utf8"), t.stdout.on("data", (c) => {
    s += c;
    const u = s.split(/\r?\n/);
    s = u.pop() ?? "";
    for (const g of u) {
      const r = g.trim();
      if (r.startsWith("{"))
        try {
          const f = JSON.parse(r);
          i == null || i.webContents.send("tracker:event", f);
        } catch {
        }
    }
  }), t.stderr.setEncoding("utf8"), t.stderr.on("data", (c) => {
    console.error("[tracker stderr]", c.trim());
  }), t.on("exit", (c) => {
    _ === t && (_ = null), i == null || i.webContents.send("tracker:status-changed", { running: !1, code: c });
  }), { running: !0, pid: t.pid ?? null };
}
function Q() {
  return new Promise((n) => {
    const a = _;
    if (!a) return n();
    const l = setTimeout(() => {
      a.killed || a.kill(), n();
    }, 2500);
    a.once("exit", () => {
      clearTimeout(l), n();
    });
    try {
      a.stdin.write(`stop
`), a.stdin.end();
    } catch {
      a.kill();
    }
  });
}
async function I(n) {
  const { sqliteExe: a, dbPath: l } = j();
  if (!v.existsSync(l) || !v.existsSync(a)) return [];
  const e = [
    "-cmd",
    ".timeout 3000",
    "-cmd",
    "PRAGMA query_only = ON;",
    "-json",
    l,
    n
  ];
  for (let t = 0; t < 2; t++)
    try {
      const { stdout: s } = await at(a, e, {
        windowsHide: !0,
        timeout: 5e3
      }), c = s.trim();
      return c ? JSON.parse(c) : [];
    } catch (s) {
      if ((s instanceof Error ? s.message : String(s)).includes("no such table")) return [];
      if (t === 0) {
        await new Promise((u) => setTimeout(u, 120));
        continue;
      }
      throw s;
    }
  return [];
}
function C() {
  const n = d.join(process.env.VITE_PUBLIC, "icon.ico"), a = d.join(process.env.VITE_PUBLIC, "icon.png"), l = v.existsSync(n) ? n : a;
  let e = null;
  const t = d.join(process.env.VITE_PUBLIC, "splash.html");
  v.existsSync(t) && (e = new W({
    width: 340,
    height: 340,
    frame: !1,
    resizable: !1,
    alwaysOnTop: !0,
    backgroundColor: "#f4f4f5",
    icon: l
  }), e.loadFile(t)), i = new W({
    show: !1,
    backgroundColor: "#f4f4f5",
    icon: l,
    webPreferences: {
      preload: d.join(G, "preload.mjs")
    }
  }), i.setMenu(null);
  const s = Date.now();
  i.once("ready-to-show", () => {
    const c = Date.now() - s, u = e ? Math.max(0, 1200 - c) : 0;
    setTimeout(() => {
      e && !e.isDestroyed() && (e.close(), e = null), i && !i.isDestroyed() && i.show();
    }, u);
  }), i.on("minimize", () => {
    i == null || i.hide();
  }), i.on("closed", () => {
    i = null;
  }), i.webContents.on("did-finish-load", () => {
    i == null || i.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  }), q ? i.loadURL(q) : i.loadFile(d.join(J, "index.html"));
}
h.on("window-all-closed", () => {
  U && h.quit();
});
h.on("activate", () => {
  W.getAllWindows().length === 0 && C();
});
let z = !1;
h.on("before-quit", async (n) => {
  U = !0, O && (clearInterval(O), O = null), _ && !z && (n.preventDefault(), z = !0, await Q(), h.quit());
});
function A(n) {
  if (n.length === 0) return 0;
  n.sort((t, s) => t[0] - s[0]);
  let a = 0, l = n[0][0], e = n[0][1];
  for (let t = 1; t < n.length; t++) {
    const [s, c] = n[t];
    s <= e ? e = Math.max(e, c) : (a += e - l, l = s, e = c);
  }
  return a += e - l, a;
}
async function N(n, a) {
  const l = Math.floor(Date.now() / 1e3), e = await I(`
    SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
    FROM app_sessions
    WHERE start_time < ${a}
      AND (is_active = 1 OR end_time > ${n})
    ORDER BY start_time DESC;
  `), t = [], s = /* @__PURE__ */ new Map(), c = e.map((r) => {
    const f = r.is_active ? l : r.end_time ?? r.start_time, T = Math.max(n, r.start_time), M = Math.min(a, l, f), o = Math.max(0, M - T);
    o > 0 && t.push([T, M]);
    const w = s.get(r.app_key);
    return w ? (w.session_count += 1, r.is_active && (w.is_active = 1), o > 0 && w.intervals.push([T, M])) : s.set(r.app_key, {
      app_key: r.app_key,
      app_name: r.app_name,
      session_count: 1,
      is_active: r.is_active ? 1 : 0,
      intervals: o > 0 ? [[T, M]] : []
    }), {
      ...r,
      duration: o
    };
  }), u = A(t), g = Array.from(s.values()).map((r) => ({
    app_key: r.app_key,
    app_name: r.app_name,
    session_count: r.session_count,
    total_duration: A(r.intervals),
    is_active: r.is_active
  })).sort((r, f) => f.total_duration - r.total_duration);
  return { totalOpenSeconds: u, appTotals: g, sessions: c };
}
const K = h.requestSingleInstanceLock();
K ? h.on("second-instance", () => {
  !i || i.isDestroyed() ? C() : (i.isMinimized() && i.restore(), i.show(), i.focus());
}) : h.quit();
function F() {
  const n = h.isPackaged ? ["--hidden"] : [d.resolve(h.getAppPath()), "--hidden"];
  return { path: process.execPath, args: n };
}
h.whenReady().then(() => {
  if (!K) return;
  const n = F();
  h.isPackaged && (h.getLoginItemSettings(n).openAtLogin || h.setLoginItemSettings({
    openAtLogin: !0,
    ...n
  })), rt(), X.on("resume", () => {
    B();
  }), D.handle(
    "app:get-autostart",
    () => h.getLoginItemSettings(F()).openAtLogin
  ), D.handle("app:set-autostart", (e, t) => {
    const s = F();
    return h.setLoginItemSettings({
      openAtLogin: t,
      ...s
    }), h.getLoginItemSettings(s).openAtLogin;
  }), D.handle("tracker:start", () => Y()), D.handle("tracker:stop", () => Q()), D.handle("tracker:status", () => ({
    running: !!(_ && !_.killed),
    pid: (_ == null ? void 0 : _.pid) ?? null
  }));
  let a = null;
  D.handle("db:get-dashboard", async () => {
    const e = /* @__PURE__ */ new Date();
    e.setHours(0, 0, 0, 0);
    const t = Math.floor(e.getTime() / 1e3), s = t + 86400;
    try {
      const c = await I(`
        SELECT id, app_name, app_key, start_time, process_count
        FROM app_sessions
        WHERE is_active = 1
        ORDER BY start_time DESC;
      `), u = await N(t, s), g = await I(`
        SELECT id, app_name, app_key, start_time, end_time, duration, is_active, process_count
        FROM app_sessions
        ORDER BY start_time DESC
        LIMIT 50;
      `), r = await I(`
        SELECT start_time, end_time, is_active
        FROM app_sessions
        WHERE start_time < ${s}
          AND (is_active = 1 OR end_time > ${t});
      `), f = {
        activeApps: c,
        appTotals: u.appTotals.slice(0, 25),
        recentSessions: g,
        todayStartSec: t,
        todayIntervals: r
      };
      return a = f, f;
    } catch (c) {
      return console.error("[db:get-dashboard]", c), a || {
        activeApps: [],
        appTotals: [],
        recentSessions: [],
        todayStartSec: t,
        todayIntervals: []
      };
    }
  }), D.handle("db:get-day-data", async (e, t) => {
    const s = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
    if (!s)
      return { date: t, totalOpenSeconds: 0, appTotals: [], sessions: [] };
    const c = Number(s[1]), u = Number(s[2]) - 1, g = Number(s[3]), r = new Date(c, u, g, 0, 0, 0, 0), f = Math.floor(r.getTime() / 1e3), T = f + 86400, M = await N(f, T);
    return { date: t, ...M };
  }), D.handle("db:get-history-trends", async () => {
    const e = /* @__PURE__ */ new Date(), t = Math.floor(e.getTime() / 1e3), s = new Date(e.getFullYear(), e.getMonth(), e.getDate()), c = new Date(e.getFullYear(), e.getMonth() - 11, 1), u = Math.floor(c.getTime() / 1e3), g = await I(`
      SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
      FROM app_sessions
      WHERE start_time < ${t + 86400}
        AND (is_active = 1 OR end_time > ${u});
    `), r = /* @__PURE__ */ new Map(), f = (p) => `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, "0")}-${String(p.getDate()).padStart(2, "0")}`;
    for (const p of g) {
      const m = Math.max(u, p.start_time), y = Math.min(
        t,
        p.is_active ? t : p.end_time ?? p.start_time
      );
      if (y <= m) continue;
      const S = new Date(m * 1e3);
      for (S.setHours(0, 0, 0, 0); Math.floor(S.getTime() / 1e3) < y; ) {
        const P = Math.floor(S.getTime() / 1e3), R = P + 86400, E = Math.max(m, P), b = Math.min(y, R);
        if (b > E) {
          const L = f(S), V = r.get(L);
          V ? V.push([E, b]) : r.set(L, [[E, b]]);
        }
        S.setDate(S.getDate() + 1);
      }
    }
    const T = /* @__PURE__ */ new Map();
    for (const [p, m] of r.entries())
      T.set(p, A(m));
    const M = (s.getDay() + 6) % 7, o = new Date(s);
    o.setDate(s.getDate() - M);
    const w = [];
    for (let p = 11; p >= 0; p--) {
      const m = new Date(o);
      m.setDate(o.getDate() - p * 7);
      let y = 0, S = 0;
      for (let R = 0; R < 7; R++) {
        const E = new Date(m);
        E.setDate(m.getDate() + R);
        const b = T.get(f(E)) ?? 0;
        b > 0 && (S += 1), y += b;
      }
      const P = S > 0 ? Math.round(y / S) : 0;
      w.push({
        date: f(m),
        totalMinutes: Math.round(y / 60),
        avgDailyMinutes: Math.round(P / 60)
      });
    }
    const k = [];
    for (let p = 11; p >= 0; p--) {
      const m = new Date(e.getFullYear(), e.getMonth() - p, 1), y = new Date(
        m.getFullYear(),
        m.getMonth() + 1,
        0
      ).getDate();
      let S = 0, P = 0;
      for (let E = 1; E <= y; E++) {
        const b = new Date(m.getFullYear(), m.getMonth(), E), L = T.get(f(b)) ?? 0;
        L > 0 && (P += 1), S += L;
      }
      const R = P > 0 ? Math.round(S / P) : 0;
      k.push({
        date: f(m),
        totalMinutes: Math.round(S / 60),
        avgDailyMinutes: Math.round(R / 60)
      });
    }
    return { weekly: w, monthly: k };
  });
  let l = null;
  D.handle("db:get-chrome-tabs", async () => {
    const e = /* @__PURE__ */ new Date();
    e.setHours(0, 0, 0, 0);
    const t = Math.floor(e.getTime() / 1e3), s = t + 86400, c = Math.floor(Date.now() / 1e3);
    let u = [];
    try {
      u = await I(`
        SELECT id, hwnd, title, is_focused, start_time, end_time, is_active
        FROM chrome_tabs
        WHERE start_time < ${s}
          AND (is_active = 1 OR end_time > ${t})
        ORDER BY start_time DESC;
      `);
    } catch (o) {
      return console.error("[db:get-chrome-tabs]", o), l || { activeTabs: [], tabTotals: [], recentTabs: [], todayStartSec: t };
    }
    const g = [], r = /* @__PURE__ */ new Map(), f = u.slice(0, 60).map((o) => {
      const w = o.is_active ? c : o.end_time ?? o.start_time, k = Math.max(t, o.start_time), p = Math.min(s, c, w), m = Math.max(0, p - k);
      return { ...o, duration: m };
    });
    for (const o of u) {
      o.is_active && g.push({
        id: o.id,
        hwnd: o.hwnd,
        title: o.title,
        is_focused: o.is_focused,
        start_time: o.start_time
      });
      const w = o.is_active ? c : o.end_time ?? o.start_time, k = Math.max(t, o.start_time), p = Math.min(s, c, w), m = Math.max(0, p - k), y = r.get(o.title);
      y ? (y.visits += 1, o.is_active && (y.is_active = 1), m > 0 && y.intervals.push([k, p])) : r.set(o.title, {
        title: o.title,
        visits: 1,
        is_active: o.is_active ? 1 : 0,
        intervals: m > 0 ? [[k, p]] : []
      });
    }
    const T = Array.from(r.values()).map((o) => ({
      title: o.title,
      visits: o.visits,
      is_active: o.is_active,
      total_duration: A(o.intervals)
    })).sort((o, w) => w.total_duration - o.total_duration), M = { activeTabs: g, tabTotals: T, recentTabs: f, todayStartSec: t };
    return l = M, M;
  }), D.handle("ignore:get", () => {
    const { ignorePath: e } = j();
    return v.existsSync(e) ? v.readFileSync(e, "utf8").split(/\r?\n/).map((t) => t.trim()).filter((t) => t.length > 0 && !t.startsWith("#")) : [];
  }), D.handle("ignore:save", (e, t) => {
    const { ignorePath: s } = j(), c = Array.from(
      new Set(
        t.map((g) => g.trim()).filter((g) => g.length > 0 && !g.startsWith("#"))
      )
    ), u = `${s}.tmp`;
    return v.writeFileSync(u, c.join(`\r
`) + `\r
`, "utf8"), v.renameSync(u, s), c;
  }), process.argv.includes("--hidden") || C(), Y();
});
export {
  ht as MAIN_DIST,
  J as RENDERER_DIST,
  q as VITE_DEV_SERVER_URL
};
