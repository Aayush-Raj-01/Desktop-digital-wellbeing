import { useCallback, useEffect, useMemo, useState } from 'react'
import { Play, RefreshCw, Square, X } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'
import type { DashboardData, DayData, TodayInterval } from './vite-env.d'

type TabId = 'overview' | 'breakdown' | 'history' | 'sessions' | 'ignored'

const PIE_COLORS = [
  '#2563eb',
  '#0d9488',
  '#d97706',
  '#7c3aed',
  '#db2777',
  '#16a34a',
  '#ea580c',
  '#0284c7',
  '#65a30d',
  '#9333ea',
  '#e11d48',
  '#059669',
  '#ca8a04',
  '#4f46e5',
  '#0891b2',
]
const OTHER_COLOR = '#94a3b8'

function formatDuration(totalSeconds: number): string {
  const secs = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  if (h > 0) return `${h}h ${m}m ${s}s`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

function formatTime(epochSeconds: number | null): string {
  if (!epochSeconds) return '—'
  return new Date(epochSeconds * 1000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function toLocalDateInputValue(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getYesterdayDateStr(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return toLocalDateInputValue(d)
}

function computeMergedOpenSeconds(
  intervals: TodayInterval[],
  dayStartSec: number,
  nowSec: number,
): number {
  if (intervals.length === 0 || dayStartSec <= 0) return 0
  const dayEndSec = dayStartSec + 86400
  const upperBound = Math.min(nowSec, dayEndSec)
  const clamped: Array<[number, number]> = []

  for (const item of intervals) {
    const start = Math.max(dayStartSec, item.start_time)
    const rawEnd = item.is_active ? nowSec : (item.end_time ?? item.start_time)
    const end = Math.min(upperBound, rawEnd)
    if (end > start) {
      clamped.push([start, end])
    }
  }

  if (clamped.length === 0) return 0
  clamped.sort((a, b) => a[0] - b[0])

  let total = 0
  let curStart = clamped[0][0]
  let curEnd = clamped[0][1]

  for (let i = 1; i < clamped.length; i++) {
    const [s, e] = clamped[i]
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

const EMPTY_DASHBOARD: DashboardData = {
  activeApps: [],
  appTotals: [],
  recentSessions: [],
  todayStartSec: 0,
  todayIntervals: [],
}

function App() {
  const [tab, setTab] = useState<TabId>('overview')
  const [status, setStatus] = useState<{ running: boolean; pid: number | null }>({
    running: false,
    pid: null,
  })
  const [dashboard, setDashboard] = useState<DashboardData>(EMPTY_DASHBOARD)
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getYesterdayDateStr(),
  )
  const [dayData, setDayData] = useState<DayData>({
    date: getYesterdayDateStr(),
    totalOpenSeconds: 0,
    appTotals: [],
    sessions: [],
  })
  const [ignored, setIgnored] = useState<string[]>([])
  const [newIgnore, setNewIgnore] = useState('')
  const [search, setSearch] = useState('')
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000))
  const [busy, setBusy] = useState(false)

  const refreshAll = useCallback(async () => {
    const [nextStatus, nextDash, nextIgnore] = await Promise.all([
      window.traceTime.getStatus(),
      window.traceTime.getDashboard(),
      window.traceTime.getIgnoredProcesses(),
    ])
    setStatus(nextStatus)
    setDashboard(nextDash)
    setIgnored(nextIgnore)
  }, [])

  const loadSelectedDay = useCallback(async (dateStr: string) => {
    const data = await window.traceTime.getDayData(dateStr)
    setDayData(data)
  }, [])

  useEffect(() => {
    void refreshAll()

    const unsubEvent = window.traceTime.onTrackerEvent((evt) => {
      if (
        evt.type === 'started' ||
        evt.type === 'stopped' ||
        evt.type === 'session_started' ||
        evt.type === 'session_closed' ||
        evt.type === 'config_reloaded'
      ) {
        void refreshAll()
      }
    })

    const unsubStatus = window.traceTime.onStatusChanged((next) => {
      setStatus((prev) => ({ ...prev, running: next.running }))
      void refreshAll()
    })

    const pollTimer = setInterval(() => {
      void window.traceTime.getDashboard().then(setDashboard)
    }, 5000)

    const tickTimer = setInterval(() => {
      setNowSec(Math.floor(Date.now() / 1000))
    }, 1000)

    return () => {
      unsubEvent()
      unsubStatus()
      clearInterval(pollTimer)
      clearInterval(tickTimer)
    }
  }, [refreshAll])

  useEffect(() => {
    if (tab === 'history') {
      void loadSelectedDay(selectedDate)
    }
  }, [tab, selectedDate, loadSelectedDay])

  const activeTimeSeconds = useMemo(() => {
    return computeMergedOpenSeconds(
      dashboard.todayIntervals,
      dashboard.todayStartSec,
      nowSec,
    )
  }, [dashboard.todayIntervals, dashboard.todayStartSec, nowSec])

  const activeProcessCount = useMemo(() => {
    return dashboard.activeApps.reduce((sum, app) => sum + app.process_count, 0)
  }, [dashboard.activeApps])

  const chartData = useMemo(() => {
    return dashboard.appTotals.slice(0, 8).map((app) => ({
      name: app.app_name.replace(/\.exe$/i, ''),
      minutes: Number((app.total_duration / 60).toFixed(1)),
      totalSeconds: app.total_duration,
    }))
  }, [dashboard.appTotals])

  const pieBreakdown = useMemo(() => {
    const nonZero = dashboard.appTotals.filter((a) => a.total_duration > 0)
    const totalSec = nonZero.reduce((sum, a) => sum + a.total_duration, 0)
    if (totalSec === 0) {
      return { slices: [], lessUsedApps: [], totalSec: 0, mainCount: 0 }
    }

    const maxIndividual = 15
    const minShare = 0.015 // < 1.5% is treated as very less used
    const mainApps: typeof nonZero = []
    const lessUsedApps: typeof nonZero = []

    for (const app of nonZero) {
      const share = app.total_duration / totalSec
      if (mainApps.length < maxIndividual && (share >= minShare || mainApps.length < 5)) {
        mainApps.push(app)
      } else {
        lessUsedApps.push(app)
      }
    }

    const slices = mainApps.map((app, idx) => ({
      name: app.app_name.replace(/\.exe$/i, ''),
      value: app.total_duration,
      pct: Math.round((app.total_duration / totalSec) * 100),
      color: PIE_COLORS[idx % PIE_COLORS.length],
    }))

    if (lessUsedApps.length > 0) {
      const restTotal = lessUsedApps.reduce((sum, a) => sum + a.total_duration, 0)
      slices.push({
        name: `Less used (${lessUsedApps.length} apps)`,
        value: restTotal,
        pct: Math.max(1, Math.round((restTotal / totalSec) * 100)),
        color: OTHER_COLOR,
      })
    }

    return { slices, lessUsedApps, totalSec, mainCount: mainApps.length }
  }, [dashboard.appTotals])

  const historyChartData = useMemo(() => {
    return dayData.appTotals.slice(0, 8).map((app) => ({
      name: app.app_name.replace(/\.exe$/i, ''),
      minutes: Number((app.total_duration / 60).toFixed(1)),
      totalSeconds: app.total_duration,
    }))
  }, [dayData.appTotals])

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return dashboard.recentSessions
    return dashboard.recentSessions.filter(
      (s) =>
        s.app_name.toLowerCase().includes(q) ||
        s.app_key.toLowerCase().includes(q),
    )
  }, [dashboard.recentSessions, search])

  const handleToggleTracker = async () => {
    setBusy(true)
    try {
      if (status.running) {
        await window.traceTime.stopTracker()
      } else {
        await window.traceTime.startTracker()
      }
      await refreshAll()
    } finally {
      setBusy(false)
    }
  }

  const handleAddIgnore = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newIgnore.trim()
    if (!trimmed) return
    const updated = await window.traceTime.saveIgnoredProcesses([
      ...ignored,
      trimmed,
    ])
    setIgnored(updated)
    setNewIgnore('')
    await refreshAll()
  }

  const handleRemoveIgnore = async (entry: string) => {
    const updated = await window.traceTime.saveIgnoredProcesses(
      ignored.filter((item) => item !== entry),
    )
    setIgnored(updated)
    await refreshAll()
  }

  const todayDateStr = toLocalDateInputValue(new Date())

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <h1>TraceTime</h1>
          <span
            className={`status-text ${status.running ? 'running' : 'stopped'}`}
          >
            {status.running ? `Running (PID ${status.pid ?? '—'})` : 'Stopped'}
          </span>
        </div>

        <div className="controls">
          <button
            className="btn"
            onClick={() => {
              void refreshAll()
              if (tab === 'history') void loadSelectedDay(selectedDate)
            }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          <button
            className={`btn ${status.running ? 'btn-danger' : 'btn-primary'}`}
            disabled={busy}
            onClick={() => void handleToggleTracker()}
          >
            {status.running ? (
              <>
                <Square size={13} />
                Stop
              </>
            ) : (
              <>
                <Play size={13} />
                Start
              </>
            )}
          </button>
        </div>
      </header>

      <section className="summary-strip">
        <div className="summary-item">
          <div className="summary-label">Total Time Opened Today</div>
          <div className="summary-value">{formatDuration(activeTimeSeconds)}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Active Applications</div>
          <div className="summary-value">{dashboard.activeApps.length}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Tracked Processes</div>
          <div className="summary-value">{activeProcessCount}</div>
        </div>
      </section>

      <nav className="tabs">
        <button
          className={`tab-btn ${tab === 'overview' ? 'active' : ''}`}
          onClick={() => setTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${tab === 'breakdown' ? 'active' : ''}`}
          onClick={() => setTab('breakdown')}
        >
          Usage Pie
        </button>
        <button
          className={`tab-btn ${tab === 'history' ? 'active' : ''}`}
          onClick={() => setTab('history')}
        >
          Previous Days
        </button>
        <button
          className={`tab-btn ${tab === 'sessions' ? 'active' : ''}`}
          onClick={() => setTab('sessions')}
        >
          Sessions ({dashboard.recentSessions.length})
        </button>
        <button
          className={`tab-btn ${tab === 'ignored' ? 'active' : ''}`}
          onClick={() => setTab('ignored')}
        >
          Ignored ({ignored.length})
        </button>
      </nav>

      {tab === 'overview' && (
        <>
          <div className="two-col">
            <section className="panel">
              <div className="panel-header">
                <h2>Total Time by App (Today)</h2>
                <span className="subtle">Minutes</span>
              </div>
              {chartData.length === 0 ? (
                <div className="empty-state">No usage data recorded yet.</div>
              ) : (
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                      <XAxis type="number" stroke="#71717a" fontSize={12} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={110}
                        stroke="#52525b"
                        fontSize={12}
                      />
                      <Tooltip
                        formatter={(_value, _name, item) => [
                          formatDuration(
                            Number(
                              (item?.payload as { totalSeconds?: number })
                                ?.totalSeconds ?? 0,
                            ),
                          ),
                          'Total Time',
                        ]}
                        contentStyle={{
                          background: '#ffffff',
                          border: '1px solid #d4d4d8',
                          borderRadius: 5,
                          color: '#18181b',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="minutes" fill="#2563eb" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>Running Now</h2>
                <span className="subtle">{dashboard.activeApps.length} active</span>
              </div>
              {dashboard.activeApps.length === 0 ? (
                <div className="empty-state">No active applications.</div>
              ) : (
                <div className="active-list">
                  {dashboard.activeApps.map((app) => (
                    <div className="active-row" key={app.id}>
                      <div>
                        <div className="app-name">{app.app_name}</div>
                        <div className="app-meta">
                          Started {formatTime(app.start_time)} &middot;{' '}
                          {app.process_count}{' '}
                          {app.process_count === 1 ? 'proc' : 'procs'}
                        </div>
                      </div>
                      <span className="duration-mono">
                        {formatDuration(
                          Math.max(
                            0,
                            nowSec -
                              Math.max(dashboard.todayStartSec, app.start_time),
                          ),
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="panel">
            <div className="panel-header">
              <h2>Applications (Today)</h2>
            </div>
            {dashboard.appTotals.length === 0 ? (
              <div className="empty-state">No usage data recorded yet.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Application</th>
                      <th>Status</th>
                      <th>Sessions</th>
                      <th>Total Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.appTotals.map((row) => (
                      <tr key={row.app_key}>
                        <td>{row.app_name}</td>
                        <td>
                          <span
                            className={`state-tag ${row.is_active ? 'live' : 'idle'}`}
                          >
                            {row.is_active ? 'Running' : 'Idle'}
                          </span>
                        </td>
                        <td>{row.session_count}</td>
                        <td>{formatDuration(row.total_duration)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {tab === 'breakdown' && (
        <div className="pie-layout">
          <section className="panel">
            <div className="panel-header">
              <h2>Most &amp; Less Used Apps (Today)</h2>
              <span className="subtle">
                {pieBreakdown.mainCount} apps
                {pieBreakdown.lessUsedApps.length > 0
                  ? ` + ${pieBreakdown.lessUsedApps.length} very less used`
                  : ''}
              </span>
            </div>
            {pieBreakdown.slices.length === 0 ? (
              <div className="empty-state">No usage data recorded today yet.</div>
            ) : (
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={pieBreakdown.slices}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={112}
                      paddingAngle={2}
                    >
                      {pieBreakdown.slices.map((slice) => (
                        <Cell key={slice.name} fill={slice.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [
                        formatDuration(Number(value ?? 0)),
                        'Time Today',
                      ]}
                      contentStyle={{
                        background: '#ffffff',
                        border: '1px solid #d4d4d8',
                        borderRadius: 5,
                        color: '#18181b',
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Breakdown</h2>
              <span className="subtle">
                {formatDuration(pieBreakdown.totalSec)} total app time
              </span>
            </div>
            {pieBreakdown.slices.length === 0 ? (
              <div className="empty-state">No breakdown available yet.</div>
            ) : (
              <div className="legend-list">
                {pieBreakdown.slices.map((slice) => (
                  <div className="legend-row" key={slice.name}>
                    <div className="legend-left">
                      <span
                        className="legend-swatch"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="app-name">{slice.name}</span>
                    </div>
                    <div className="legend-right">
                      <span className="legend-pct">{slice.pct}%</span>
                      <span className="duration-mono">
                        {formatDuration(slice.value)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {pieBreakdown.lessUsedApps.length > 0 && (
              <>
                <div className="panel-header" style={{ marginTop: 6 }}>
                  <h2>Less Used Apps ({pieBreakdown.lessUsedApps.length})</h2>
                </div>
                <div className="active-list">
                  {pieBreakdown.lessUsedApps.map((app) => (
                    <div className="active-row" key={app.app_key}>
                      <span className="app-name">{app.app_name}</span>
                      <span className="duration-mono">
                        {formatDuration(app.total_duration)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {tab === 'history' && (
        <>
          <section className="panel">
            <div className="panel-header">
              <h2>Previous Day Usage</h2>
              <div className="date-controls">
                <button
                  className="btn"
                  onClick={() => setSelectedDate(getYesterdayDateStr())}
                >
                  Yesterday
                </button>
                <button
                  className="btn"
                  onClick={() => setSelectedDate(todayDateStr)}
                >
                  Today
                </button>
                <input
                  type="date"
                  className="text-input"
                  max={todayDateStr}
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value)
                  }}
                />
              </div>
            </div>
          </section>

          <section className="summary-strip">
            <div className="summary-item">
              <div className="summary-label">Total Time Opened ({dayData.date})</div>
              <div className="summary-value">
                {formatDuration(dayData.totalOpenSeconds)}
              </div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Apps Used</div>
              <div className="summary-value">{dayData.appTotals.length}</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Sessions</div>
              <div className="summary-value">{dayData.sessions.length}</div>
            </div>
          </section>

          <div className="two-col">
            <section className="panel">
              <div className="panel-header">
                <h2>App Time ({dayData.date})</h2>
                <span className="subtle">Minutes</span>
              </div>
              {historyChartData.length === 0 ? (
                <div className="empty-state">No data recorded for {dayData.date}.</div>
              ) : (
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <BarChart
                      data={historyChartData}
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                      <XAxis type="number" stroke="#71717a" fontSize={12} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={110}
                        stroke="#52525b"
                        fontSize={12}
                      />
                      <Tooltip
                        formatter={(_value, _name, item) => [
                          formatDuration(
                            Number(
                              (item?.payload as { totalSeconds?: number })
                                ?.totalSeconds ?? 0,
                            ),
                          ),
                          'Total Time',
                        ]}
                        contentStyle={{
                          background: '#ffffff',
                          border: '1px solid #d4d4d8',
                          borderRadius: 5,
                          color: '#18181b',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="minutes" fill="#2563eb" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>Applications ({dayData.date})</h2>
              </div>
              {dayData.appTotals.length === 0 ? (
                <div className="empty-state">No apps recorded for {dayData.date}.</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Application</th>
                        <th>Sessions</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dayData.appTotals.map((row) => (
                        <tr key={row.app_key}>
                          <td>{row.app_name}</td>
                          <td>{row.session_count}</td>
                          <td>{formatDuration(row.total_duration)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {tab === 'sessions' && (
        <section className="panel">
          <div className="panel-header">
            <h2>Recent Sessions</h2>
            <input
              className="text-input"
              placeholder="Filter by app name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {filteredSessions.length === 0 ? (
            <div className="empty-state">No matching sessions found.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Application</th>
                    <th>Status</th>
                    <th>Started</th>
                    <th>Ended</th>
                    <th>Duration</th>
                    <th>Procs</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSessions.map((s) => (
                    <tr key={s.id}>
                      <td>{s.app_name}</td>
                      <td>
                        <span
                          className={`state-tag ${s.is_active ? 'live' : 'idle'}`}
                        >
                          {s.is_active ? 'Running' : 'Closed'}
                        </span>
                      </td>
                      <td>{formatTime(s.start_time)}</td>
                      <td>{formatTime(s.end_time)}</td>
                      <td>
                        {formatDuration(
                          s.is_active
                            ? Math.max(0, nowSec - s.start_time)
                            : (s.duration ?? 0),
                        )}
                      </td>
                      <td>{s.process_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'ignored' && (
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Ignored Processes</h2>
              <span className="subtle">
                Stored in <code>ignored_processes.txt</code>
              </span>
            </div>
          </div>

          <form className="ignore-form" onSubmit={(e) => void handleAddIgnore(e)}>
            <input
              className="text-input"
              placeholder="e.g. notepad.exe"
              value={newIgnore}
              onChange={(e) => setNewIgnore(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Add
            </button>
          </form>

          {ignored.length === 0 ? (
            <div className="empty-state">No ignored processes configured.</div>
          ) : (
            <div className="ignore-list">
              {ignored.map((entry) => (
                <span className="ignore-item" key={entry}>
                  {entry}
                  <button
                    className="ignore-remove"
                    onClick={() => void handleRemoveIgnore(entry)}
                    title={`Remove ${entry}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default App
