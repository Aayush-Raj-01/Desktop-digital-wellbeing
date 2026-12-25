import { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage, powerMonitor, shell } from 'electron'
import { ChildProcess, ChildProcessWithoutNullStreams, execFile, spawn } from 'node:child_process'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import updaterPkg from 'electron-updater'



const { autoUpdater } = updaterPkg


const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

let trackerProc: ChildProcessWithoutNullStreams | null = null
let isQuitting = false


let tray: Tray | null = null

function showMainWindow() {
  if (!win || win.isDestroyed()) {
    createWindow()
    return
  }
  if (win.isMinimized()) {
    win.restore()
  }
  win.show()
  win.focus()
}

let trayTooltipTimer: NodeJS.Timeout | null = null
const activeSqliteProcs = new Set<ChildProcess>()

function clearTrayTooltipTimer() {
  if (trayTooltipTimer) {
    clearInterval(trayTooltipTimer)
    trayTooltipTimer = null
  }
}

function stopAllSqliteQueries() {
  for (const proc of activeSqliteProcs) {
    try {
      proc.kill()
    } catch {
      // ignore if already exited
    }
  }
  activeSqliteProcs.clear()
}

function formatDurationShort(totalSeconds: number): string {
  const secs = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

async function updateTrayTooltip() {
  if (!tray || tray.isDestroyed()) return
  try {
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)
    const todayStartSec = Math.floor(startOfDay.getTime() / 1000)
    const todayEndSec = todayStartSec + 86400
    const stats = await computeDayStats(todayStartSec, todayEndSec)
    const stateLabel = trackerProc && !trackerProc.killed ? 'Tracking' : 'Paused'
    tray.setToolTip(
      `TraceTime (${stateLabel})\nToday Uptime: ${formatDurationShort(stats.totalOpenSeconds)}`,
    )
  } catch {
    // Keep existing tooltip if query fails
  }
}

function createTray() {
  const icoPath = path.join(process.env.VITE_PUBLIC!, 'icon.ico')
  const pngPath = path.join(process.env.VITE_PUBLIC!, 'icon.png')
  const iconPath = fs.existsSync(icoPath) ? icoPath : pngPath
  const icon = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath)
    : nativeImage.createEmpty()

  tray = new Tray(icon)
  tray.setToolTip('TraceTime — Today Uptime: 0s')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open TraceTime',
      click: showMainWindow,
    },
    { type: 'separator' },
    {
      label: 'Quit TraceTime',
      click: () => {
        isQuitting = true
        app.quit()
      },
    },
  ])

  tray.setContextMenu(contextMenu)
  tray.on('click', showMainWindow)
  tray.on('double-click', showMainWindow)

  void updateTrayTooltip()
  clearTrayTooltipTimer()
  trayTooltipTimer = setInterval(() => {
    void updateTrayTooltip()
  }, 10000)
}

function getTrackPaths() {
  if (app.isPackaged) {
    const userDataDir = app.getPath('userData')
    const defaultIgnore = path.join(process.resourcesPath, 'ignored_processes.txt')
    const userIgnore = path.join(userDataDir, 'ignored_processes.txt')
    if (!fs.existsSync(userIgnore) && fs.existsSync(defaultIgnore)) {
      fs.copyFileSync(defaultIgnore, userIgnore)
    }

    return {
      trackerExe: path.join(process.resourcesPath, 'tracker.exe'),
      sqliteExe: path.join(process.resourcesPath, 'sqlite3.exe'),
      dbPath: path.join(userDataDir, 'tracetime.db'),
      ignorePath: userIgnore,
      logPath: path.join(userDataDir, 'tracker.log'),
    }
  }

  const trackDir = path.join(process.env.APP_ROOT!, 'track')
  return {
    trackerExe: path.join(trackDir, 'tracker.exe'),
    dbPath: path.join(trackDir, 'tracetime.db'),
    ignorePath: path.join(trackDir, 'ignored_processes.txt'),
    logPath: path.join(trackDir, 'tracker.log'),
    sqliteExe: path.join(trackDir, 'sqlite3.exe'),
  }
}

function startTracker() {
  if (isQuitting) {
    return { running: false, pid: null }
  }
  if (trackerProc && !trackerProc.killed) {
    return { running: true, pid: trackerProc.pid ?? null }
  }

  const { trackerExe, dbPath, ignorePath, logPath } = getTrackPaths()
  if (!fs.existsSync(trackerExe)) {
    throw new Error(`tracker.exe not found at ${trackerExe}`)
  }

  const child = spawn(
    trackerExe,
    ['--db', dbPath, '--ignore', ignorePath, '--log', logPath, '--stdin-control'],
    { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] },
  )
  trackerProc = child

  let buffer = ''
  child.stdout.setEncoding('utf8')
  child.stdout.on('data', (chunk: string) => {
    buffer += chunk
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''

    for (const raw of lines) {
      const line = raw.trim()
      if (!line.startsWith('{')) continue
      try {
        const evt = JSON.parse(line)
        win?.webContents.send('tracker:event', evt)
      } catch {
        // ignore non-JSON output
      }
    }
  })

  child.stderr.setEncoding('utf8')
  child.stderr.on('data', (chunk: string) => {
    console.error('[tracker stderr]', chunk.trim())
  })

  child.on('exit', (code) => {
    if (trackerProc === child) trackerProc = null
    win?.webContents.send('tracker:status-changed', { running: false, code })
  })

  return { running: true, pid: child.pid ?? null }
}

function stopTracker(): Promise<void> {
  return new Promise((resolve) => {
    const child = trackerProc
    if (!child) return resolve()

    let settled = false
    let hardKillTimer: NodeJS.Timeout | null = null
    const finish = () => {
      if (settled) return
      settled = true
      clearTimeout(fallback)
      if (hardKillTimer) clearTimeout(hardKillTimer)
      if (trackerProc === child) trackerProc = null
      resolve()
    }

    const fallback = setTimeout(() => {
      if (child.pid && process.platform === 'win32') {
        execFile('taskkill', ['/F', '/T', '/PID', String(child.pid)], { windowsHide: true }, () => {
          finish()
        })
        hardKillTimer = setTimeout(finish, 1000)
        return
      }
      if (!child.killed) child.kill('SIGKILL')
      hardKillTimer = setTimeout(finish, 1000)
    }, 2500)

    child.once('exit', finish)

    try {
      child.stdin.write('stop\n')
      child.stdin.end()
    } catch {
      child.kill()
    }
  })
}

function execSqliteFile(sqliteExe: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      sqliteExe,
      args,
      { windowsHide: true, timeout: 10000 },
      (err, stdout) => {
        activeSqliteProcs.delete(child)
        if (err) reject(err)
        else resolve(stdout)
      },
    )
    activeSqliteProcs.add(child)
  })
}

async function runSqliteJson<T>(sql: string): Promise<T[]> {
  if (isQuitting) return []
  const { sqliteExe, dbPath } = getTrackPaths()
  if (!fs.existsSync(dbPath) || !fs.existsSync(sqliteExe)) return []

  const args = [
    '-cmd',
    '.timeout 5000',
    '-cmd',
    'PRAGMA query_only = ON;',
    '-json',
    dbPath,
    sql,
  ]

  for (let attempt = 0; attempt < 4; attempt++) {
    if (isQuitting) return []
    try {
      const stdout = await execSqliteFile(sqliteExe, args)
      if (isQuitting) return []
      const trimmed = stdout.trim()
      return trimmed ? (JSON.parse(trimmed) as T[]) : []
    } catch (err) {
      if (isQuitting) return []
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('no such table')) return []
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, 150 * (attempt + 1)))
        continue
      }
      throw err
    }
  }
  return []
}


function createWindow() {
  const icoPath = path.join(process.env.VITE_PUBLIC!, 'icon.ico')
  const pngPath = path.join(process.env.VITE_PUBLIC!, 'icon.png')
  const windowIcon = fs.existsSync(icoPath) ? icoPath : pngPath

  let splashWin: BrowserWindow | null = null
  const splashPath = path.join(process.env.VITE_PUBLIC!, 'splash.html')
  if (fs.existsSync(splashPath)) {
    splashWin = new BrowserWindow({
      width: 340,
      height: 340,
      frame: false,
      resizable: false,
      alwaysOnTop: true,
      backgroundColor: '#f4f4f5',
      icon: windowIcon,
    })
    void splashWin.loadFile(splashPath)
  }

  win = new BrowserWindow({
    show: false,
    backgroundColor: '#f4f4f5',
    icon: windowIcon,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })
  win.setMenu(null)

  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url)
      if (
        parsed.protocol === 'https:' ||
        parsed.protocol === 'http:' ||
        parsed.protocol === 'mailto:'
      ) {
        void shell.openExternal(url)
      }
    } catch {
      // ignore invalid URL
    }
    return { action: 'deny' }
  })

  const splashShownAt = Date.now()
  win.once('ready-to-show', () => {
    const elapsed = Date.now() - splashShownAt
    const waitMs = splashWin ? Math.max(0, 1200 - elapsed) : 0
    setTimeout(() => {
      if (splashWin && !splashWin.isDestroyed()) {
        splashWin.close()
        splashWin = null
      }
      if (win && !win.isDestroyed()) {
        win.show()
      }
    }, waitMs)
  })
  win.on('minimize', () => {
    win?.hide()
  })
  // Clicking X closes and destroys the BrowserWindow (terminating the renderer
  // process to free RAM) while Electron + tracker.exe stay alive in the tray.
  win.on('closed', () => {
    win = null
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (isQuitting) {
    app.quit()
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

let isStoppingTracker = false

app.on('before-quit', async (e) => {
  isQuitting = true
  clearTrayTooltipTimer()
  stopAllSqliteQueries()
  if (trackerProc && !isStoppingTracker) {
    e.preventDefault()
    isStoppingTracker = true
    await stopTracker()
    app.quit()
  }
})

interface DayAppRow {
  id: number
  app_name: string
  app_key: string
  start_time: number
  end_time: number | null
  is_active: number
  process_count: number
}

interface AppMetadataRow {
  app_key: string
  display_name: string
  exe_path: string
}

interface FocusRow {
  app_key: string
  start_time: number
  end_time: number | null
  is_active: number
}

interface ResolvedAppMeta {
  display_name: string
  exe_path: string
  icon_url: string | null
}

const appIconCache = new Map<string, string | null>()

async function getAppIconDataUrl(exePath: string): Promise<string | null> {
  if (!exePath) return null
  if (appIconCache.has(exePath)) {
    return appIconCache.get(exePath) ?? null
  }
  try {
    if (!fs.existsSync(exePath)) {
      appIconCache.set(exePath, null)
      return null
    }
    const img = await app.getFileIcon(exePath, { size: 'normal' })
    const url = img.isEmpty() ? null : img.toDataURL()
    appIconCache.set(exePath, url)
    return url
  } catch {
    appIconCache.set(exePath, null)
    return null
  }
}

async function loadResolvedAppMetaMap(): Promise<Map<string, ResolvedAppMeta>> {
  const rows = await runSqliteJson<AppMetadataRow>(`
    SELECT app_key, display_name, exe_path
    FROM app_metadata;
  `)
  const map = new Map<string, ResolvedAppMeta>()
  await Promise.all(
    rows.map(async (row) => {
      const icon_url = await getAppIconDataUrl(row.exe_path)
      map.set(row.app_key, {
        display_name: row.display_name,
        exe_path: row.exe_path,
        icon_url,
      })
    }),
  )
  return map
}

function mergeIntervalsSeconds(intervals: Array<[number, number]>): number {
  if (intervals.length === 0) return 0
  intervals.sort((a, b) => a[0] - b[0])
  let total = 0
  let curStart = intervals[0][0]
  let curEnd = intervals[0][1]
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i]
    if (s <= curEnd) {
      curEnd = Math.max(curEnd, e)
    } else {
      total += curEnd - curStart
      curStart = s
      curEnd = e
    }
  }
  total += curEnd - curStart
  return total
}

async function computeDayStats(dayStartSec: number, dayEndSec: number) {
  const nowSec = Math.floor(Date.now() / 1000)
  const [rows, focusRows, metaMap] = await Promise.all([
    runSqliteJson<DayAppRow>(`
      SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
      FROM app_sessions
      WHERE start_time < ${dayEndSec}
        AND (is_active = 1 OR end_time > ${dayStartSec})
      ORDER BY start_time DESC;
    `),
    runSqliteJson<FocusRow>(`
      SELECT app_key, start_time, end_time, is_active
      FROM focus_sessions
      WHERE start_time < ${dayEndSec}
        AND (is_active = 1 OR end_time > ${dayStartSec});
    `),
    loadResolvedAppMetaMap(),
  ])

  const allIntervals: Array<[number, number]> = []
  const appMap = new Map<
    string,
    {
      app_key: string
      app_name: string
      session_count: number
      is_active: number
      intervals: Array<[number, number]>
    }
  >()

  const sessions = rows.map((row) => {
    const rawEnd = row.is_active ? nowSec : (row.end_time ?? row.start_time)
    const clampedStart = Math.max(dayStartSec, row.start_time)
    const clampedEnd = Math.min(dayEndSec, nowSec, rawEnd)
    const dur = Math.max(0, clampedEnd - clampedStart)

    if (dur > 0) {
      allIntervals.push([clampedStart, clampedEnd])
    }

    const existing = appMap.get(row.app_key)
    if (existing) {
      existing.session_count += 1
      if (row.is_active) existing.is_active = 1
      if (dur > 0) existing.intervals.push([clampedStart, clampedEnd])
    } else {
      appMap.set(row.app_key, {
        app_key: row.app_key,
        app_name: row.app_name,
        session_count: 1,
        is_active: row.is_active ? 1 : 0,
        intervals: dur > 0 ? [[clampedStart, clampedEnd]] : [],
      })
    }

    const meta = metaMap.get(row.app_key)
    return {
      ...row,
      display_name: meta?.display_name ?? row.app_name.replace(/\.exe$/i, ''),
      icon_url: meta?.icon_url ?? null,
      duration: dur,
    }
  })

  const allFocusIntervals: Array<[number, number]> = []
  const focusByKeyIntervals = new Map<string, Array<[number, number]>>()
  for (const f of focusRows) {
    const rawEnd = f.is_active ? nowSec : (f.end_time ?? f.start_time)
    const clampedStart = Math.max(dayStartSec, f.start_time)
    const clampedEnd = Math.min(dayEndSec, nowSec, rawEnd)
    if (clampedEnd > clampedStart) {
      allFocusIntervals.push([clampedStart, clampedEnd])
      const list = focusByKeyIntervals.get(f.app_key)
      if (list) list.push([clampedStart, clampedEnd])
      else focusByKeyIntervals.set(f.app_key, [[clampedStart, clampedEnd]])
    }
  }

  const totalOpenSeconds = mergeIntervalsSeconds(allIntervals)
  const totalFocusSeconds = mergeIntervalsSeconds(allFocusIntervals)
  const appTotals = Array.from(appMap.values())
    .map((entry) => {
      const meta = metaMap.get(entry.app_key)
      const fList = focusByKeyIntervals.get(entry.app_key)
      return {
        app_key: entry.app_key,
        app_name: entry.app_name,
        display_name: meta?.display_name ?? entry.app_name.replace(/\.exe$/i, ''),
        icon_url: meta?.icon_url ?? null,
        session_count: entry.session_count,
        total_duration: mergeIntervalsSeconds(entry.intervals),
        focus_duration: fList ? mergeIntervalsSeconds(fList) : 0,
        is_active: entry.is_active,
      }
    })
    .sort((a, b) => b.total_duration - a.total_duration)

  return { totalOpenSeconds, totalFocusSeconds, appTotals, sessions, metaMap }
}

const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (!win || win.isDestroyed()) {
      createWindow()
    } else {
      if (win.isMinimized()) win.restore()
      win.show()
      win.focus()
    }
  })
}

function getLoginOptions() {
  const args = app.isPackaged
    ? ['--hidden']
    : [path.resolve(app.getAppPath()), '--hidden']
  return { path: process.execPath, args }
}

let updateReadyVersion: string | null = null
let isInstallingUpdate = false

function setupAutoUpdate(){
  if(!app.isPackaged) return

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true
  autoUpdater.autoRunAppAfterInstall = true

  autoUpdater.on('error', (err) => {
    console.error('[autoUpdater error]', err)
  })
  autoUpdater.on('update-downloaded',(info) => {
    updateReadyVersion = info.version
    win?.webContents.send('app:update-ready',info.version)
  })
  ipcMain.handle('app:get-update-ready', () => updateReadyVersion)
  ipcMain.handle('app:restart-and-update',async () => {
    if (isInstallingUpdate) return
    isInstallingUpdate = true
    isQuitting = true
    isStoppingTracker = true
    clearTrayTooltipTimer()
    stopAllSqliteQueries()
    try {
      await stopTracker()
      if (tray && !tray.isDestroyed()) {
        tray.destroy()
        tray = null
      }
      autoUpdater.quitAndInstall(false, true)
    } catch (err) {
      isInstallingUpdate = false
      isQuitting = false
      isStoppingTracker = false
      console.error('[app:restart-and-update]', err)
      throw err
    }
  })

  void autoUpdater.checkForUpdates()
  setInterval(() => {
    void autoUpdater.checkForUpdates()
  },4*60*60*1000)
}

app.whenReady().then(() => {
  if (!gotTheLock) return

  const loginOpts = getLoginOptions()
  if (app.isPackaged) {
    const loginSettings = app.getLoginItemSettings(loginOpts)
    if (!loginSettings.openAtLogin) {
      app.setLoginItemSettings({
        openAtLogin: true,
        ...loginOpts,
      })
    }
  }

  createTray()
  setupAutoUpdate()
  powerMonitor.on('resume', () => {
    void updateTrayTooltip()
  })
  powerMonitor.on('shutdown', () => {
    isQuitting = true
    if (trackerProc && !isStoppingTracker) {
      isStoppingTracker = true
      void stopTracker().finally(() => {
        app.quit()
      })
    }
  })
  ipcMain.handle('app:get-autostart', () =>
    app.isPackaged
      ? app.getLoginItemSettings(getLoginOptions()).openAtLogin
      : false,
  )
  ipcMain.handle('app:set-autostart', (_event, enabled: boolean) => {
    if (!app.isPackaged) return false
    const opts = getLoginOptions()
    app.setLoginItemSettings({
      openAtLogin: enabled,
      ...opts,
    })
    return app.getLoginItemSettings(opts).openAtLogin
  })
  ipcMain.handle('tracker:start', () => startTracker())
  ipcMain.handle('tracker:stop', () => stopTracker())
  ipcMain.handle('tracker:status', () => ({
    running: Boolean(trackerProc && !trackerProc.killed),
    pid: trackerProc?.pid ?? null,
  }))

  let lastGoodDashboard: unknown = null

  ipcMain.handle('db:get-dashboard', async () => {
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)
    const todayStartSec = Math.floor(startOfDay.getTime() / 1000)
    const todayEndSec = todayStartSec + 86400

    try {
      const [
        rawActiveApps,
        todayStats,
        rawRecentSessions,
        todayIntervals,
        todayFocusIntervals,
        activeFocusRows,
      ] = await Promise.all([
        runSqliteJson<DayAppRow>(`
          SELECT id, app_name, app_key, start_time, process_count
          FROM app_sessions
          WHERE is_active = 1
          ORDER BY start_time DESC;
        `),
        computeDayStats(todayStartSec, todayEndSec),
        runSqliteJson<DayAppRow & { end_time: number | null; duration: number | null }>(`
          SELECT id, app_name, app_key, start_time, end_time, duration, is_active, process_count
          FROM app_sessions
          ORDER BY start_time DESC
          LIMIT 50;
        `),
        runSqliteJson<{
          start_time: number
          end_time: number | null
          is_active: number
        }>(`
          SELECT start_time, end_time, is_active
          FROM app_sessions
          WHERE start_time < ${todayEndSec}
            AND (is_active = 1 OR end_time > ${todayStartSec});
        `),
        runSqliteJson<{
          start_time: number
          end_time: number | null
          is_active: number
        }>(`
          SELECT start_time, end_time, is_active
          FROM focus_sessions
          WHERE start_time < ${todayEndSec}
            AND (is_active = 1 OR end_time > ${todayStartSec});
        `),
        runSqliteJson<{ app_key: string }>(`
          SELECT app_key
          FROM focus_sessions
          WHERE is_active = 1
          ORDER BY start_time DESC
          LIMIT 1;
        `),
      ])

      const activeApps = rawActiveApps.map((a) => {
        const meta = todayStats.metaMap.get(a.app_key)
        return {
          ...a,
          display_name: meta?.display_name ?? a.app_name.replace(/\.exe$/i, ''),
          icon_url: meta?.icon_url ?? null,
        }
      })

      const recentSessions = rawRecentSessions.map((s) => {
        const meta = todayStats.metaMap.get(s.app_key)
        return {
          ...s,
          display_name: meta?.display_name ?? s.app_name.replace(/\.exe$/i, ''),
          icon_url: meta?.icon_url ?? null,
        }
      })

      const result = {
        activeApps,
        appTotals: todayStats.appTotals.slice(0, 25),
        recentSessions,
        todayStartSec,
        todayIntervals,
        todayFocusIntervals,
        focusedAppKey: activeFocusRows[0]?.app_key ?? null,
      }
      lastGoodDashboard = result
      return result
    } catch (err) {
      console.error('[db:get-dashboard]', err)
      if (lastGoodDashboard) return lastGoodDashboard
      return {
        activeApps: [],
        appTotals: [],
        recentSessions: [],
        todayStartSec,
        todayIntervals: [],
        todayFocusIntervals: [],
        focusedAppKey: null,
      }
    }
  })

  ipcMain.handle('db:get-day-data', async (_event, dateStr: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr)
    if (!match) {
      return {
        date: dateStr,
        totalOpenSeconds: 0,
        totalFocusSeconds: 0,
        appTotals: [],
        sessions: [],
        chromeTabs: { tabTotals: [], recentTabs: [] },
      }
    }
    const year = Number(match[1])
    const month = Number(match[2]) - 1
    const day = Number(match[3])
    const dayStart = new Date(year, month, day, 0, 0, 0, 0)
    const dayStartSec = Math.floor(dayStart.getTime() / 1000)
    const dayEndSec = dayStartSec + 86400

    const [stats, chromeStats] = await Promise.all([
      computeDayStats(dayStartSec, dayEndSec),
      computeChromeDayStats(dayStartSec, dayEndSec),
    ])
    return {
      date: dateStr,
      totalOpenSeconds: stats.totalOpenSeconds,
      totalFocusSeconds: stats.totalFocusSeconds,
      appTotals: stats.appTotals,
      sessions: stats.sessions,
      chromeTabs: {
        tabTotals: chromeStats.tabTotals,
        recentTabs: chromeStats.recentTabs,
      },
    }
  })

  ipcMain.handle('db:get-history-trends', async () => {
    const now = new Date()
    const nowSec = Math.floor(now.getTime() / 1000)

    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const oldestDate = new Date(now.getFullYear(), now.getMonth() - 11, 1)
    const oldestSec = Math.floor(oldestDate.getTime() / 1000)

    const rows = await runSqliteJson<DayAppRow>(`
      SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
      FROM app_sessions
      WHERE start_time < ${nowSec + 86400}
        AND (is_active = 1 OR end_time > ${oldestSec});
    `)

    // Map YYYY-MM-DD -> intervals on that day
    const dayIntervals = new Map<string, Array<[number, number]>>()
    const fmtDate = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

    for (const row of rows) {
      const start = Math.max(oldestSec, row.start_time)
      const end = Math.min(
        nowSec,
        row.is_active ? nowSec : (row.end_time ?? row.start_time),
      )
      if (end <= start) continue

      const cursor = new Date(start * 1000)
      cursor.setHours(0, 0, 0, 0)
      while (Math.floor(cursor.getTime() / 1000) < end) {
        const dStart = Math.floor(cursor.getTime() / 1000)
        const dEnd = dStart + 86400
        const cs = Math.max(start, dStart)
        const ce = Math.min(end, dEnd)
        if (ce > cs) {
          const key = fmtDate(cursor)
          const list = dayIntervals.get(key)
          if (list) list.push([cs, ce])
          else dayIntervals.set(key, [[cs, ce]])
        }
        cursor.setDate(cursor.getDate() + 1)
      }
    }

    const daySeconds = new Map<string, number>()
    for (const [key, list] of dayIntervals.entries()) {
      daySeconds.set(key, mergeIntervalsSeconds(list))
    }

    // Weekly: all Monday-based weeks from oldestDate's week up to thisMonday
    const dayOfWeek = (todayStart.getDay() + 6) % 7 // 0=Mon..6=Sun
    const thisMonday = new Date(todayStart)
    thisMonday.setDate(todayStart.getDate() - dayOfWeek)

    const oldestDow = (oldestDate.getDay() + 6) % 7
    const firstMonday = new Date(oldestDate)
    firstMonday.setDate(oldestDate.getDate() - oldestDow)

    const weekly = []
    for (
      const wStart = new Date(firstMonday);
      wStart.getTime() <= thisMonday.getTime();
      wStart.setDate(wStart.getDate() + 7)
    ) {
      const days = []
      let totalSec = 0
      let activeDays = 0
      for (let d = 0; d < 7; d++) {
        const cur = new Date(wStart)
        cur.setDate(wStart.getDate() + d)
        const dateKey = fmtDate(cur)
        const sec = daySeconds.get(dateKey) ?? 0
        if (sec > 0) activeDays += 1
        totalSec += sec
        days.push({
          date: dateKey,
          totalMinutes: Math.round(sec / 60),
        })
      }
      const wEnd = new Date(wStart)
      wEnd.setDate(wStart.getDate() + 6)
      const avgSec = activeDays > 0 ? Math.round(totalSec / activeDays) : 0
      weekly.push({
        startDate: fmtDate(wStart),
        endDate: fmtDate(wEnd),
        totalMinutes: Math.round(totalSec / 60),
        avgDailyMinutes: Math.round(avgSec / 60),
        days,
      })
    }

    // Monthly: last 12 months, with each day as its own point
    const monthly = []
    for (let m = 11; m >= 0; m--) {
      const mStart = new Date(now.getFullYear(), now.getMonth() - m, 1)
      const daysInMonth = new Date(
        mStart.getFullYear(),
        mStart.getMonth() + 1,
        0,
      ).getDate()
      const days = []
      let totalSec = 0
      let activeDays = 0
      for (let d = 1; d <= daysInMonth; d++) {
        const cur = new Date(mStart.getFullYear(), mStart.getMonth(), d)
        const dateKey = fmtDate(cur)
        const sec = daySeconds.get(dateKey) ?? 0
        if (sec > 0) activeDays += 1
        totalSec += sec
        days.push({
          date: dateKey,
          totalMinutes: Math.round(sec / 60),
        })
      }
      const avgSec = activeDays > 0 ? Math.round(totalSec / activeDays) : 0
      monthly.push({
        monthStart: fmtDate(mStart),
        totalMinutes: Math.round(totalSec / 60),
        avgDailyMinutes: Math.round(avgSec / 60),
        days,
      })
    }

    return { weekly, monthly }
  })

  async function computeChromeDayStats(dayStartSec: number, dayEndSec: number) {
    const nowSec = Math.floor(Date.now() / 1000)
    const rows = await runSqliteJson<{
      id: number
      hwnd: number
      title: string
      is_focused: number
      start_time: number
      end_time: number | null
      is_active: number
    }>(`
      SELECT id, hwnd, title, is_focused, start_time, end_time, is_active
      FROM chrome_tabs
      WHERE start_time < ${dayEndSec}
        AND (is_active = 1 OR end_time > ${dayStartSec})
      ORDER BY start_time DESC;
    `)

    const activeTabs: Array<{
      id: number
      hwnd: number
      title: string
      is_focused: number
      start_time: number
    }> = []

    const titleMap = new Map<
      string,
      { title: string; visits: number; is_active: number; intervals: Array<[number, number]> }
    >()

    const recentTabs = rows.slice(0, 60).map((row) => {
      const rawEnd = row.is_active ? nowSec : (row.end_time ?? row.start_time)
      const clampedStart = Math.max(dayStartSec, row.start_time)
      const clampedEnd = Math.min(dayEndSec, nowSec, rawEnd)
      const dur = Math.max(0, clampedEnd - clampedStart)
      return { ...row, duration: dur }
    })

    for (const row of rows) {
      if (row.is_active) {
        activeTabs.push({
          id: row.id,
          hwnd: row.hwnd,
          title: row.title,
          is_focused: row.is_focused,
          start_time: row.start_time,
        })
      }
      const rawEnd = row.is_active ? nowSec : (row.end_time ?? row.start_time)
      const clampedStart = Math.max(dayStartSec, row.start_time)
      const clampedEnd = Math.min(dayEndSec, nowSec, rawEnd)
      const dur = Math.max(0, clampedEnd - clampedStart)

      const existing = titleMap.get(row.title)
      if (existing) {
        existing.visits += 1
        if (row.is_active) existing.is_active = 1
        if (dur > 0) existing.intervals.push([clampedStart, clampedEnd])
      } else {
        titleMap.set(row.title, {
          title: row.title,
          visits: 1,
          is_active: row.is_active ? 1 : 0,
          intervals: dur > 0 ? [[clampedStart, clampedEnd]] : [],
        })
      }
    }

    const tabTotals = Array.from(titleMap.values())
      .map((entry) => ({
        title: entry.title,
        visits: entry.visits,
        is_active: entry.is_active,
        total_duration: mergeIntervalsSeconds(entry.intervals),
      }))
      .sort((a, b) => b.total_duration - a.total_duration)

    return { activeTabs, tabTotals, recentTabs }
  }

  let lastGoodChromeTabs: unknown = null

  ipcMain.handle('db:get-chrome-tabs', async () => {
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)
    const todayStartSec = Math.floor(startOfDay.getTime() / 1000)
    const todayEndSec = todayStartSec + 86400

    try {
      const stats = await computeChromeDayStats(todayStartSec, todayEndSec)
      const result = { ...stats, todayStartSec }
      lastGoodChromeTabs = result
      return result
    } catch (err) {
      console.error('[db:get-chrome-tabs]', err)
      if (lastGoodChromeTabs) return lastGoodChromeTabs
      return { activeTabs: [], tabTotals: [], recentTabs: [], todayStartSec }
    }
  })

  ipcMain.handle('ignore:get', () => {
    const { ignorePath } = getTrackPaths()
    if (!fs.existsSync(ignorePath)) return []
    return fs
      .readFileSync(ignorePath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith('#'))
  })

  ipcMain.handle('ignore:save', (_event, entries: string[]) => {
    const { ignorePath } = getTrackPaths()
    const normalized = Array.from(
      new Set(
        entries
          .map((e) => e.trim())
          .filter((e) => e.length > 0 && !e.startsWith('#')),
      ),
    )
    const tmpPath = `${ignorePath}.tmp`
    fs.writeFileSync(tmpPath, normalized.join('\r\n') + '\r\n', 'utf8')
    fs.renameSync(tmpPath, ignorePath)
    return normalized
  })

  ipcMain.handle('app:open-external', async (_event, url: string) => {
    if (typeof url !== 'string') return
    try {
      const parsed = new URL(url)
      if (
        parsed.protocol === 'https:' ||
        parsed.protocol === 'http:' ||
        parsed.protocol === 'mailto:'
      ) {
        await shell.openExternal(url)
      }
    } catch {
      // ignore malformed URL
    }
  })
  
  if (!process.argv.includes('--hidden')) {
    createWindow()
  }
  startTracker()
})
