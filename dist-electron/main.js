import { app as u, BrowserWindow as j, ipcMain as _, nativeImage as b, Tray as L, Menu as F } from "electron";
import { execFile as N, spawn as V } from "node:child_process";
import d from "node:fs";
import { promisify as W } from "node:util";
import { fileURLToPath as q } from "node:url";
import c from "node:path";
const I = c.dirname(q(import.meta.url)), B = W(N);
process.env.APP_ROOT = c.join(I, "..");
const x = process.env.VITE_DEV_SERVER_URL, G = c.join(process.env.APP_ROOT, "dist-electron"), C = c.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = x ? c.join(process.env.APP_ROOT, "public") : C;
let a, p = null, P = !1, k = null;
function $() {
  const t = c.join(process.env.VITE_PUBLIC, "icon.png"), e = d.existsSync(t) ? b.createFromPath(t) : b.createEmpty();
  k = new L(e), k.setToolTip("TraceTime — Running in background");
  const s = F.buildFromTemplate([
    {
      label: "Open TraceTime",
      click: () => {
        !a || a.isDestroyed() ? R() : (a.show(), a.focus());
      }
    },
    { type: "separator" },
    {
      label: "Quit TraceTime",
      click: () => {
        P = !0, u.quit();
      }
    }
  ]);
  k.setContextMenu(s), k.on("double-click", () => {
    !a || a.isDestroyed() ? R() : (a.show(), a.focus());
  });
}
function v() {
  const t = u.isPackaged ? c.join(process.resourcesPath, "track") : c.join(process.env.APP_ROOT, "track");
  return {
    trackerExe: c.join(t, "tracker.exe"),
    dbPath: c.join(t, "tracetime.db"),
    ignorePath: c.join(t, "ignored_processes.txt"),
    logPath: c.join(t, "tracker.log"),
    sqliteExe: c.join(t, "sqlite3.exe")
  };
}
function O() {
  if (p && !p.killed)
    return { running: !0, pid: p.pid ?? null };
  const { trackerExe: t, dbPath: e, ignorePath: s, logPath: r } = v();
  if (!d.existsSync(t))
    throw new Error(`tracker.exe not found at ${t}`);
  const n = V(
    t,
    ["--db", e, "--ignore", s, "--log", r, "--stdin-control"],
    { windowsHide: !0, stdio: ["pipe", "pipe", "pipe"] }
  );
  p = n;
  let o = "";
  return n.stdout.setEncoding("utf8"), n.stdout.on("data", (l) => {
    o += l;
    const m = o.split(/\r?\n/);
    o = m.pop() ?? "";
    for (const f of m) {
      const i = f.trim();
      if (i.startsWith("{"))
        try {
          const h = JSON.parse(i);
          a == null || a.webContents.send("tracker:event", h);
        } catch {
        }
    }
  }), n.stderr.setEncoding("utf8"), n.stderr.on("data", (l) => {
    console.error("[tracker stderr]", l.trim());
  }), n.on("exit", (l) => {
    p === n && (p = null), a == null || a.webContents.send("tracker:status-changed", { running: !1, code: l });
  }), { running: !0, pid: n.pid ?? null };
}
function A() {
  return new Promise((t) => {
    const e = p;
    if (!e) return t();
    const s = setTimeout(() => {
      e.killed || e.kill(), t();
    }, 2500);
    e.once("exit", () => {
      clearTimeout(s), t();
    });
    try {
      e.stdin.write(`stop
`), e.stdin.end();
    } catch {
      e.kill();
    }
  });
}
async function S(t) {
  const { sqliteExe: e, dbPath: s } = v();
  if (!d.existsSync(s) || !d.existsSync(e)) return [];
  try {
    const { stdout: r } = await B(
      e,
      ["-readonly", "-json", s, t],
      { windowsHide: !0, timeout: 5e3 }
    ), n = r.trim();
    return n ? JSON.parse(n) : [];
  } catch {
    return [];
  }
}
function R() {
  a = new j({
    icon: c.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: c.join(I, "preload.mjs")
    }
  }), a.setMenu(null), a.on("close", (t) => {
    P || (t.preventDefault(), a == null || a.hide());
  }), a.webContents.on("did-finish-load", () => {
    a == null || a.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  }), x ? a.loadURL(x) : a.loadFile(c.join(C, "index.html"));
}
u.on("window-all-closed", () => {
  P && u.quit();
});
u.on("activate", () => {
  j.getAllWindows().length === 0 && R();
});
let w = !1;
u.on("before-quit", async (t) => {
  P = !0, p && !w && (t.preventDefault(), w = !0, await A(), u.quit());
});
function D(t) {
  if (t.length === 0) return 0;
  t.sort((n, o) => n[0] - o[0]);
  let e = 0, s = t[0][0], r = t[0][1];
  for (let n = 1; n < t.length; n++) {
    const [o, l] = t[n];
    o <= r ? r = Math.max(r, l) : (e += r - s, s = o, r = l);
  }
  return e += r - s, e;
}
async function M(t, e) {
  const s = Math.floor(Date.now() / 1e3), r = await S(`
    SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
    FROM app_sessions
    WHERE start_time < ${e}
      AND (is_active = 1 OR end_time > ${t})
    ORDER BY start_time DESC;
  `), n = [], o = /* @__PURE__ */ new Map(), l = r.map((i) => {
    const h = i.is_active ? s : i.end_time ?? i.start_time, E = Math.max(t, i.start_time), g = Math.min(e, s, h), y = Math.max(0, g - E);
    y > 0 && n.push([E, g]);
    const T = o.get(i.app_key);
    return T ? (T.session_count += 1, i.is_active && (T.is_active = 1), y > 0 && T.intervals.push([E, g])) : o.set(i.app_key, {
      app_key: i.app_key,
      app_name: i.app_name,
      session_count: 1,
      is_active: i.is_active ? 1 : 0,
      intervals: y > 0 ? [[E, g]] : []
    }), {
      ...i,
      duration: y
    };
  }), m = D(n), f = Array.from(o.values()).map((i) => ({
    app_key: i.app_key,
    app_name: i.app_name,
    session_count: i.session_count,
    total_duration: D(i.intervals),
    is_active: i.is_active
  })).sort((i, h) => h.total_duration - i.total_duration);
  return { totalOpenSeconds: m, appTotals: f, sessions: l };
}
u.whenReady().then(() => {
  $(), _.handle("tracker:start", () => O()), _.handle("tracker:stop", () => A()), _.handle("tracker:status", () => ({
    running: !!(p && !p.killed),
    pid: (p == null ? void 0 : p.pid) ?? null
  })), _.handle("db:get-dashboard", async () => {
    const t = /* @__PURE__ */ new Date();
    t.setHours(0, 0, 0, 0);
    const e = Math.floor(t.getTime() / 1e3), s = e + 86400, [r, n, o, l] = await Promise.all([
      S(`
        SELECT id, app_name, app_key, start_time, process_count
        FROM app_sessions
        WHERE is_active = 1
        ORDER BY start_time DESC;
      `),
      M(e, s),
      S(`
        SELECT id, app_name, app_key, start_time, end_time, duration, is_active, process_count
        FROM app_sessions
        ORDER BY start_time DESC
        LIMIT 50;
      `),
      S(`
        SELECT start_time, end_time, is_active
        FROM app_sessions
        WHERE start_time < ${s}
          AND (is_active = 1 OR end_time > ${e});
      `)
    ]);
    return {
      activeApps: r,
      appTotals: n.appTotals.slice(0, 25),
      recentSessions: o,
      todayStartSec: e,
      todayIntervals: l
    };
  }), _.handle("db:get-day-data", async (t, e) => {
    const s = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e);
    if (!s)
      return { date: e, totalOpenSeconds: 0, appTotals: [], sessions: [] };
    const r = Number(s[1]), n = Number(s[2]) - 1, o = Number(s[3]), l = new Date(r, n, o, 0, 0, 0, 0), m = Math.floor(l.getTime() / 1e3), f = m + 86400, i = await M(m, f);
    return { date: e, ...i };
  }), _.handle("ignore:get", () => {
    const { ignorePath: t } = v();
    return d.existsSync(t) ? d.readFileSync(t, "utf8").split(/\r?\n/).map((e) => e.trim()).filter((e) => e.length > 0 && !e.startsWith("#")) : [];
  }), _.handle("ignore:save", (t, e) => {
    const { ignorePath: s } = v(), r = Array.from(
      new Set(
        e.map((o) => o.trim()).filter((o) => o.length > 0 && !o.startsWith("#"))
      )
    ), n = `${s}.tmp`;
    return d.writeFileSync(n, r.join(`\r
`) + `\r
`, "utf8"), d.renameSync(n, s), r;
  }), R(), O();
});
export {
  G as MAIN_DIST,
  C as RENDERER_DIST,
  x as VITE_DEV_SERVER_URL
};
