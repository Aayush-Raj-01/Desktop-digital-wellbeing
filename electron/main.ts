import { app, BrowserWindow ,ipcMain,Menu , Tray , nativeImage } from 'electron'
import { ChildProcessWithoutNullStreams ,execFile,spawn } from 'node:child_process'
import fs from 'node:fs'
import {promisify} from 'node:util'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const execFileAsync = promisify(execFile)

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

function createTray() {
  const iconPath = path.join(process.env.VITE_PUBLIC!, 'icon.png')
  const icon = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath)
    : nativeImage.createEmpty()

  tray = new Tray(icon)
  tray.setToolTip('TraceTime — Running in background')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open TraceTime',
      click: () => {
        if (!win || win.isDestroyed()) {
          createWindow()
        } else {
          win.show()
          win.focus()
        }
      },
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
  tray.on('double-click', () => {
    if (!win || win.isDestroyed()) {
      createWindow()
    } else {
      win.show()
      win.focus()
    }
  })
}

function getTrackPaths(){
  const trackDir = app.isPackaged ? path.join(process.resourcesPath,'track') : path.join(process.env.APP_ROOT!,'track')
  
  return{
    trackerExe: path.join(trackDir,'tracker.exe'),
    dbPath: path.join(trackDir,'tracetime.db'),
    ignorePath: path.join(trackDir,'ignored_processes.txt'),
    logPath: path.join(trackDir,'tracker.log'),
    sqliteExe: path.join(trackDir, 'sqlite3.exe'),
  }
}

function startTracker() {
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

    const fallback = setTimeout(() => {
      if (!child.killed) child.kill()
      resolve()
    }, 2500)

    child.once('exit', () => {
      clearTimeout(fallback)
      resolve()
    })

    try {
      child.stdin.write('stop\n')
      child.stdin.end()
    } catch {
      child.kill()
    }
  })
}

async function runSqliteJson<T>(sql: string): Promise<T[]> {
  const { sqliteExe, dbPath } = getTrackPaths()
  if (!fs.existsSync(dbPath) || !fs.existsSync(sqliteExe)) return []
  try {
    const { stdout } = await execFileAsync(
      sqliteExe,
      ['-readonly', '-json', dbPath, sql],
      { windowsHide: true, timeout: 5000 },
    )
    const trimmed = stdout.trim()
    return trimmed ? (JSON.parse(trimmed) as T[]) : []
  } catch {
    return []
  }
}


function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })
  win.setMenu(null);
  win.on('close',(e) => {
    if(!isQuitting){
      e.preventDefault()
      win?.hide()
    }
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
  const rows = await runSqliteJson<DayAppRow>(`
    SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
    FROM app_sessions
    WHERE start_time < ${dayEndSec}
      AND (is_active = 1 OR end_time > ${dayStartSec})
    ORDER BY start_time DESC;
  `)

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

    return {
      ...row,
      duration: dur,
    }
  })

  const totalOpenSeconds = mergeIntervalsSeconds(allIntervals)
  const appTotals = Array.from(appMap.values())
    .map((entry) => ({
      app_key: entry.app_key,
      app_name: entry.app_name,
      session_count: entry.session_count,
      total_duration: mergeIntervalsSeconds(entry.intervals),
      is_active: entry.is_active,
    }))
    .sort((a, b) => b.total_duration - a.total_duration)

  return { totalOpenSeconds, appTotals, sessions }
}

app.whenReady().then(() => {
  createTray()
  ipcMain.handle('tracker:start', () => startTracker())
  ipcMain.handle('tracker:stop', () => stopTracker())
  ipcMain.handle('tracker:status', () => ({
    running: Boolean(trackerProc && !trackerProc.killed),
    pid: trackerProc?.pid ?? null,
  }))

  ipcMain.handle('db:get-dashboard', async () => {
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)
    const todayStartSec = Math.floor(startOfDay.getTime() / 1000)
    const todayEndSec = todayStartSec + 86400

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
      runSqliteJson<{ start_time: number; end_time: number | null; is_active: number }>(`
        SELECT start_time, end_time, is_active
        FROM app_sessions
        WHERE start_time < ${todayEndSec}
          AND (is_active = 1 OR end_time > ${todayStartSec});
      `),
    ])

    return {
      activeApps,
      appTotals: todayStats.appTotals.slice(0, 25),
      recentSessions,
      todayStartSec,
      todayIntervals,
    }
  })

  ipcMain.handle('db:get-day-data', async (_event, dateStr: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr)
    if (!match) {
      return { date: dateStr, totalOpenSeconds: 0, appTotals: [], sessions: [] }
    }
    const year = Number(match[1])
    const month = Number(match[2]) - 1
    const day = Number(match[3])
    const dayStart = new Date(year, month, day, 0, 0, 0, 0)
    const dayStartSec = Math.floor(dayStart.getTime() / 1000)
    const dayEndSec = dayStartSec + 86400

    const stats = await computeDayStats(dayStartSec, dayEndSec)
    return { date: dateStr, ...stats }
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
  
  createWindow()
  startTracker()
})
