import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Mail,
  X,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Label,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'
import MagicBento, { type MagicBentoCardItem } from './MagicBento'
import { StartupLoader } from './components/StartupLoader'
import {
  Activity01Icon,
  Clock01Icon,
  Globe02Icon,
  Layers01Icon,
  Shield01Icon,
} from '@hugeicons/core-free-icons'
import type {
  ChromeTabsData,
  DashboardData,
  DayData,
  HistoryTrendsData,
  TodayInterval,
} from './vite-env.d'

type TabId =
  | 'overview'
  | 'breakdown'
  | 'chrome'
  | 'history'
  | 'sessions'
  | 'ignored'
  | 'info'
type ChromeSubTab = 'open' | 'all' | 'recent'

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

function getFriendlyAppName(item: { display_name?: string; app_name: string }): string {
  const friendly = item.display_name?.trim()
  if (friendly) return friendly
  return item.app_name.replace(/\.exe$/i, '')
}

function AppLogoBadge({
  iconUrl,
  name,
  small = false,
}: {
  iconUrl?: string | null
  name: string
  small?: boolean
}) {
  const cls = small ? 'app-logo app-logo-sm' : 'app-logo'
  if (iconUrl) {
    return <img src={iconUrl} alt="" className={cls} loading="lazy" />
  }
  const initial = (name.trim()[0] ?? '?').toUpperCase()
  return (
    <span
      className={small ? 'app-logo-fallback app-logo-sm' : 'app-logo-fallback'}
      aria-hidden="true"
    >
      {initial}
    </span>
  )
}

function AppNameCell({
  name,
  exeName,
  iconUrl,
  isFocused = false,
}: {
  name: string
  exeName: string
  iconUrl?: string | null
  isFocused?: boolean
}) {
  const exeBase = exeName.replace(/\.exe$/i, '')
  const showExeSub = exeBase.toLowerCase() !== name.toLowerCase()
  return (
    <div className="app-cell">
      <AppLogoBadge iconUrl={iconUrl} name={name} />
      <div className="app-cell-text">
        <div className="app-title-line">
          <span className="app-name">{name}</span>
          {isFocused && <span className="focus-pill">Focused</span>}
        </div>
        {showExeSub && <span className="app-exe-sub">{exeName}</span>}
      </div>
    </div>
  )
}

const EMPTY_DASHBOARD: DashboardData = {
  activeApps: [],
  appTotals: [],
  recentSessions: [],
  todayStartSec: 0,
  todayIntervals: [],
  todayFocusIntervals: [],
  focusedAppKey: null,
}

const EMPTY_CHROME_TABS: ChromeTabsData = {
  activeTabs: [],
  tabTotals: [],
  recentTabs: [],
  todayStartSec: 0,
}

const TOOLTIP_CONTENT_STYLE = {
  background: '#ffffff',
  border: '1px solid #d4d4d8',
  borderRadius: 6,
  color: '#18181b',
  fontSize: 12,
}

interface PieSlice {
  name: string
  value: number
  pct: number
  color: string
  icon_url?: string | null
  isGroup?: boolean
}

const UsagePieChart = memo(function UsagePieChart({
  slices,
}: {
  slices: PieSlice[]
}) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            isAnimationActive={false}
            data={slices}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={62}
            outerRadius={112}
            paddingAngle={2}
          >
            {slices.map((slice) => (
              <Cell key={slice.name} fill={slice.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [
              formatDuration(Number(value ?? 0)),
              'Time Today',
            ]}
            contentStyle={TOOLTIP_CONTENT_STYLE}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
})

function App() {
  const [tab, setTab] = useState<TabId>('overview')
  const [chromeView, setChromeView] = useState<ChromeSubTab>('open')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [status, setStatus] = useState<{ running: boolean; pid: number | null }>({
    running: false,
    pid: null,
  })
  const [dashboard, setDashboard] = useState<DashboardData>(EMPTY_DASHBOARD)
  const [chromeTabs, setChromeTabs] = useState<ChromeTabsData>(EMPTY_CHROME_TABS)
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getYesterdayDateStr(),
  )
  const [dayData, setDayData] = useState<DayData>({
    date: getYesterdayDateStr(),
    totalOpenSeconds: 0,
    totalFocusSeconds: 0,
    appTotals: [],
    sessions: [],
    chromeTabs: { tabTotals: [], recentTabs: [] },
  })
  const [historyTrends, setHistoryTrends] = useState<HistoryTrendsData>({
    weekly: [],
    monthly: [],
  })
  const [weekIndex, setWeekIndex] = useState<number | null>(null)
  const [monthIndex, setMonthIndex] = useState<number | null>(null)
  const [ignored, setIgnored] = useState<string[]>([])
  const [newIgnore, setNewIgnore] = useState('')
  const [search, setSearch] = useState('')
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000))
  const [busy, setBusy] = useState(false)
  const [autoStart, setAutoStart] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [updateVersion, setUpdateVersion] = useState<string | null>(null)

  const refreshAll = useCallback(async () => {
    const [nextStatus, nextDash, nextIgnore, nextAutoStart, nextChrome] =
      await Promise.all([
        window.traceTime.getStatus(),
        window.traceTime.getDashboard(),
        window.traceTime.getIgnoredProcesses(),
        window.traceTime.getAutoStart(),
        window.traceTime.getChromeTabs(),
      ])
    setStatus(nextStatus)
    setDashboard(nextDash)
    setIgnored(nextIgnore)
    setAutoStart(nextAutoStart)
    setChromeTabs(nextChrome)
  }, [])

  const loadSelectedDay = useCallback(async (dateStr: string) => {
    const [data, trends] = await Promise.all([
      window.traceTime.getDayData(dateStr),
      window.traceTime.getHistoryTrends(),
    ])
    setDayData(data)
    setHistoryTrends(trends)
  }, [])

  useEffect(() => {
    let mounted = true
    void refreshAll().finally(() => {
      if (mounted) setInitialLoading(false)
    })

    const unsubEvent = window.traceTime.onTrackerEvent((evt) => {
      if (
        evt.type === 'started' ||
        evt.type === 'stopped' ||
        evt.type === 'session_started' ||
        evt.type === 'session_closed' ||
        evt.type === 'chrome_tab_changed' ||
        evt.type === 'config_reloaded'
      ) {
        void refreshAll()
      }
    })

    const unsubStatus = window.traceTime.onStatusChanged((next) => {
      setStatus((prev) => ({ ...prev, running: next.running }))
      void refreshAll()
    })

    void window.traceTime.getUpdateReady().then(setUpdateVersion)
    const unsubUpdate = window.traceTime.onUpdateReady(setUpdateVersion)

    const pollTimer = setInterval(() => {
      void window.traceTime.getDashboard().then(setDashboard)
      void window.traceTime.getChromeTabs().then(setChromeTabs)
    }, 5000)

    const tickTimer = setInterval(() => {
      setNowSec(Math.floor(Date.now() / 1000))
    }, 1000)

    return () => {
      mounted = false
      unsubEvent()
      unsubStatus()
      unsubUpdate()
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

  const focusTimeSeconds = useMemo(() => {
    return computeMergedOpenSeconds(
      dashboard.todayFocusIntervals ?? [],
      dashboard.todayStartSec,
      nowSec,
    )
  }, [dashboard.todayFocusIntervals, dashboard.todayStartSec, nowSec])

  const activeProcessCount = useMemo(() => {
    return dashboard.activeApps.reduce((sum, app) => sum + app.process_count, 0)
  }, [dashboard.activeApps])

  const chartData = useMemo(() => {
    return dashboard.appTotals.slice(0, 16).map((app) => ({
      name: getFriendlyAppName(app),
      minutes: Number((app.total_duration / 60).toFixed(1)),
      avgSessionMinutes: Number(
        (app.total_duration / Math.max(1, app.session_count) / 60).toFixed(1),
      ),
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

    const slices: PieSlice[] = mainApps.map((app, idx) => ({
      name: getFriendlyAppName(app),
      value: app.total_duration,
      pct: Math.round((app.total_duration / totalSec) * 100),
      color: PIE_COLORS[idx % PIE_COLORS.length],
      icon_url: app.icon_url ?? null,
    }))

    if (lessUsedApps.length > 0) {
      const restTotal = lessUsedApps.reduce((sum, a) => sum + a.total_duration, 0)
      slices.push({
        name: `Less used (${lessUsedApps.length} apps)`,
        value: restTotal,
        pct: Math.max(1, Math.round((restTotal / totalSec) * 100)),
        color: OTHER_COLOR,
        icon_url: null,
        isGroup: true,
      })
    }

    return { slices, lessUsedApps, totalSec, mainCount: mainApps.length }
  }, [dashboard.appTotals])

  const historyChartData = useMemo(() => {
    return dayData.appTotals.slice(0, 16).map((app) => ({
      name: getFriendlyAppName(app),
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
        s.app_key.toLowerCase().includes(q) ||
        (s.display_name ?? '').toLowerCase().includes(q),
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

  const handleOpenExternal = (url: string) => {
    void window.traceTime.openExternal(url)
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('aush110804@gmail.com')
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      handleOpenExternal('mailto:aush110804@gmail.com')
    }
  }

  const todayDateStr = toLocalDateInputValue(new Date())

  const bentoCards = useMemo<MagicBentoCardItem[]>(() => {
    const topApp = dashboard.appTotals[0]
    const topShare =
      pieBreakdown.totalSec > 0 && topApp
        ? `${Math.round((topApp.total_duration / pieBreakdown.totalSec) * 100)}%`
        : '—'
    return [
      {
        id: 'today-open',
        label: 'Total Time Opened Today',
        value: formatDuration(activeTimeSeconds),
        description: `Focused ${formatDuration(focusTimeSeconds)} · ${dashboard.activeApps.length} active right now`,
        icon: Clock01Icon,
        colSpan: 2,
      },
      {
        id: 'top-app',
        label: 'Top App Today',
        value: topApp ? getFriendlyAppName(topApp) : '—',
        description: topApp
          ? `${formatDuration(topApp.total_duration)} (${topShare})`
          : 'No usage recorded today yet',
        icon: Activity01Icon,
      },
      {
        id: 'procs',
        label: 'Tracked Processes',
        value: String(activeProcessCount),
        description: `${dashboard.activeApps.length} grouped applications`,
        icon: Layers01Icon,
      },
      {
        id: 'chrome',
        label: 'Chrome Tabs Open',
        value: String(chromeTabs.activeTabs.length),
        description:
          chromeTabs.activeTabs[0]?.title ?? 'Click to view Chrome tabs',
        icon: Globe02Icon,
        colSpan: 2,
        onClick: () => setTab('chrome'),
      },
      {
        id: 'ignored',
        label: 'Ignored Processes',
        value: String(ignored.length),
        description: 'Manage excluded background processes',
        icon: Shield01Icon,
        colSpan: 2,
        onClick: () => setTab('ignored'),
      },
    ]
  }, [
    activeProcessCount,
    activeTimeSeconds,
    focusTimeSeconds,
    chromeTabs.activeTabs,
    dashboard.activeApps.length,
    dashboard.appTotals,
    ignored.length,
    pieBreakdown.totalSec,
  ])

  if (initialLoading) {
    return <StartupLoader />
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img
            src="./icon.png"
            alt="TraceTime logo"
            width={38}
            height={38}
            style={{ objectFit: 'contain' }}
          />
          <div className="brand-text">
            <h1>TraceTime</h1>
            <span className="brand-sub">App &amp; screen time tracker</span>
          </div>
        </div>

        <div className="controls">
          {updateVersion && (
            <button
              className="btn btn-primary"
              onClick={() => void window.traceTime.restartAndUpdate()}
            >
              Update &amp; Restart (v{updateVersion})
            </button>
          )}
          <div
            className="boot-rocker-wrap"
            title="Launch TraceTime hidden in tray on Windows startup"
          >
            <span className="boot-rocker-caption">
              Start on boot: <strong>{autoStart ? 'Yes' : 'No'}</strong>
            </span>
            <div className="boot-rocker-slot">
              <div className="boot-rocker">
                <div className="boot-rocker-inner">
                  <span className="boot-rocker-o">NO</span>
                  <label htmlFor="boot-rocker-switch" className="boot-rocker-label">
                    <input
                      type="checkbox"
                      id="boot-rocker-switch"
                      className="boot-rocker-input"
                      checked={autoStart}
                      onChange={(e) => {
                        void window.traceTime
                          .setAutoStart(e.target.checked)
                          .then(setAutoStart)
                      }}
                    />
                    <div className="boot-rocker-face">
                      <div className="boot-rocker-top">
                        <div className="boot-rocker-top-inner" />
                      </div>
                      <div className="boot-rocker-left" />
                      <div className="boot-rocker-right" />
                    </div>
                  </label>
                  <span className="boot-rocker-i">YES</span>
                </div>
              </div>
            </div>
          </div>

          <div className="tt-comic-btn-container">
            <button
              className="tt-comic-btn"
              disabled={busy}
              onClick={() => void handleToggleTracker()}
            >
              <div className="tt-comic-inner">
                <span className="tt-comic-text">
                  {status.running ? 'STOP' : 'START'}
                </span>
                <div className="tt-comic-halftone" />
                <div className="tt-comic-splatter" />
              </div>
              <div className="tt-comic-shadow" />
              <div className="tt-comic-frame" />
            </button>
          </div>
        </div>
      </header>

      <nav className="cir-tabs-wrap" aria-label="Primary navigation">
        <div className="cir-tabs">
          <input
            className="cir-tabs__r"
            type="radio"
            name="cir-nav-tab"
            id="cir-tab-overview"
            checked={tab === 'overview'}
            onChange={() => setTab('overview')}
          />
          <label className="cir-tabs__t" htmlFor="cir-tab-overview">
            Overview
          </label>

          <input
            className="cir-tabs__r"
            type="radio"
            name="cir-nav-tab"
            id="cir-tab-breakdown"
            checked={tab === 'breakdown'}
            onChange={() => setTab('breakdown')}
          />
          <label className="cir-tabs__t" htmlFor="cir-tab-breakdown">
            Usage Pie
          </label>

          <input
            className="cir-tabs__r"
            type="radio"
            name="cir-nav-tab"
            id="cir-tab-chrome"
            checked={tab === 'chrome'}
            onChange={() => setTab('chrome')}
          />
          <label className="cir-tabs__t" htmlFor="cir-tab-chrome">
            Chrome Tabs ({chromeTabs.activeTabs.length})
          </label>

          <input
            className="cir-tabs__r"
            type="radio"
            name="cir-nav-tab"
            id="cir-tab-history"
            checked={tab === 'history'}
            onChange={() => setTab('history')}
          />
          <label className="cir-tabs__t" htmlFor="cir-tab-history">
            Previous Days
          </label>

          <input
            className="cir-tabs__r"
            type="radio"
            name="cir-nav-tab"
            id="cir-tab-sessions"
            checked={tab === 'sessions'}
            onChange={() => setTab('sessions')}
          />
          <label className="cir-tabs__t" htmlFor="cir-tab-sessions">
            Sessions ({dashboard.recentSessions.length})
          </label>

          <input
            className="cir-tabs__r"
            type="radio"
            name="cir-nav-tab"
            id="cir-tab-ignored"
            checked={tab === 'ignored'}
            onChange={() => setTab('ignored')}
          />
          <label className="cir-tabs__t" htmlFor="cir-tab-ignored">
            Ignored ({ignored.length})
          </label>

          <input
            className="cir-tabs__r"
            type="radio"
            name="cir-nav-tab"
            id="cir-tab-info"
            checked={tab === 'info'}
            onChange={() => setTab('info')}
          />
          <label className="cir-tabs__t" htmlFor="cir-tab-info">
            Info
          </label>
        </div>
      </nav>

      {tab === 'overview' && (
        <>
          <MagicBento
            cards={bentoCards}
            columns={4}
            rowHeight={200}
            gap={12}
            radius={20}
            enableBorderGlow
            enableSpotlight
            spotlightRadius={300}
            clickEffect
            enableStars={false}
            particleCount={24}
            enableTilt={false}
            enableMagnetism={false}
            textAutoHide
            intro
          />
          <div className="two-col">
            <section className="panel">
              <div className="panel-header">
                <h2>Total Time by App (Today)</h2>
                <span className="subtle">Total vs Avg / Session</span>
              </div>
              {chartData.length === 0 ? (
                <div className="empty-state">No usage data recorded yet.</div>
              ) : (
                <div style={{ width: '100%', height: 330 }}>
                  <ResponsiveContainer>
                    <ComposedChart
                      data={chartData}
                      margin={{ left: 6, right: 12, top: 12, bottom: 16 }}
                    >
                      <CartesianGrid vertical={false} stroke="#f4f4f5" />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tickMargin={6}
                        height={72}
                        stroke="#71717a"
                        fontSize={11}
                        interval={0}
                        angle={-40}
                        textAnchor="end"
                        tickFormatter={(value) => {
                          const s = String(value)
                          return s.length > 13 ? `${s.slice(0, 12)}…` : s
                        }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        stroke="#71717a"
                        fontSize={11}
                      >
                        <Label
                          value="Minutes"
                          angle={-90}
                          position="insideLeft"
                          style={{ textAnchor: 'middle' }}
                          fill="#71717a"
                          fontSize={11}
                        />
                      </YAxis>
                      <Tooltip
                        formatter={(value, name) => [
                          formatDuration(Number(value ?? 0) * 60),
                          String(name),
                        ]}
                        contentStyle={{
                          background: '#ffffff',
                          border: '1px solid #d4d4d8',
                          borderRadius: 6,
                          color: '#18181b',
                          fontSize: 12,
                        }}
                      />
                      <Bar
                        isAnimationActive={false}
                        name="Total Time"
                        dataKey="minutes"
                        fill="#2563eb"
                        maxBarSize={14}
                        radius={[4, 4, 0, 0]}
                      />
                      <Line
                        isAnimationActive={false}
                        name="Avg / Session"
                        dataKey="avgSessionMinutes"
                        type="monotone"
                        stroke="#60a5fa"
                        strokeWidth={2}
                        strokeDasharray="0.1 8"
                        strokeLinecap="round"
                        activeDot={false}
                        dot={false}
                      />
                    </ComposedChart>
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
                  {dashboard.activeApps.map((app) => {
                    const friendly = getFriendlyAppName(app)
                    const isFocused = dashboard.focusedAppKey === app.app_key
                    return (
                      <div className="active-row" key={app.id}>
                        <div className="active-row-left">
                          <AppLogoBadge iconUrl={app.icon_url} name={friendly} />
                          <div>
                            <div className="app-title-line">
                              <span className="app-name">{friendly}</span>
                              {isFocused && <span className="focus-pill">Focused</span>}
                            </div>
                            <div className="app-meta">
                              Started {formatTime(app.start_time)} &middot;{' '}
                              {app.process_count}{' '}
                              {app.process_count === 1 ? 'proc' : 'procs'}
                            </div>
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
                    )
                  })}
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
                      <th>Focus</th>
                      <th>Total Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.appTotals.map((row) => (
                      <tr key={row.app_key}>
                        <td>
                          <AppNameCell
                            name={getFriendlyAppName(row)}
                            exeName={row.app_name}
                            iconUrl={row.icon_url}
                            isFocused={dashboard.focusedAppKey === row.app_key}
                          />
                        </td>
                        <td>
                          <span
                            className={`state-tag ${row.is_active ? 'live' : 'idle'}`}
                          >
                            {row.is_active ? 'Running' : 'Idle'}
                          </span>
                        </td>
                        <td>{row.session_count}</td>
                        <td>{formatDuration(row.focus_duration ?? 0)}</td>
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
              <UsagePieChart slices={pieBreakdown.slices} />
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
                      {!slice.isGroup && (
                        <AppLogoBadge
                          iconUrl={slice.icon_url}
                          name={slice.name}
                          small
                        />
                      )}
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
                      <AppNameCell
                        name={getFriendlyAppName(app)}
                        exeName={app.app_name}
                        iconUrl={app.icon_url}
                      />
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

      {tab === 'chrome' && (
        <>
          <div className="chrome-subbar">
            <div className="sub-switcher" role="tablist" aria-label="Chrome tabs view">
              <button
                type="button"
                role="tab"
                aria-selected={chromeView === 'open'}
                className={`sub-switch-btn ${chromeView === 'open' ? 'active' : ''}`}
                onClick={() => setChromeView('open')}
              >
                Open Now
                <span className="sub-switch-count">
                  {chromeTabs.activeTabs.length}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={chromeView === 'all'}
                className={`sub-switch-btn ${chromeView === 'all' ? 'active' : ''}`}
                onClick={() => setChromeView('all')}
              >
                All Today
                <span className="sub-switch-count">
                  {chromeTabs.tabTotals.length}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={chromeView === 'recent'}
                className={`sub-switch-btn ${chromeView === 'recent' ? 'active' : ''}`}
                onClick={() => setChromeView('recent')}
              >
                Recent
                <span className="sub-switch-count">
                  {chromeTabs.recentTabs.length}
                </span>
              </button>
            </div>
            <span className="subtle">
              Tracks active tab per open Chrome window
            </span>
          </div>

          {chromeView === 'open' && (
            <section className="panel">
              <div className="panel-header">
                <h2>Open Chrome Tabs Now</h2>
                <span className="subtle">
                  {chromeTabs.activeTabs.length} open
                </span>
              </div>
              {chromeTabs.activeTabs.length === 0 ? (
                <div className="empty-state">
                  No open Chrome windows detected right now.
                </div>
              ) : (
                <div className="active-list">
                  {chromeTabs.activeTabs.map((ct) => (
                    <div className="active-row" key={ct.id}>
                      <div className="chrome-row-main">
                        <div className="app-name chrome-row-title" title={ct.title}>
                          {ct.title}
                        </div>
                        <div className="app-meta">
                          Opened {formatTime(ct.start_time)}
                        </div>
                      </div>
                      <span className="duration-mono" style={{ flexShrink: 0 }}>
                        {formatDuration(
                          Math.max(
                            0,
                            nowSec -
                              Math.max(chromeTabs.todayStartSec, ct.start_time),
                          ),
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {chromeView === 'all' && (
            <section className="panel">
              <div className="panel-header">
                <h2>Chrome Tabs Today (By Total Time)</h2>
                <span className="subtle">{chromeTabs.tabTotals.length} tabs</span>
              </div>
              {chromeTabs.tabTotals.length === 0 ? (
                <div className="empty-state">No Chrome tab usage recorded today yet.</div>
              ) : (
                <div className="table-wrap">
                  <table className="chrome-table">
                    <thead>
                      <tr>
                        <th>Tab Title</th>
                        <th className="chrome-col-status">Status</th>
                        <th className="chrome-col-switches">Switches</th>
                        <th className="chrome-col-duration">Total Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chromeTabs.tabTotals.map((row) => (
                        <tr key={row.title}>
                          <td className="chrome-title-cell" title={row.title}>
                            {row.title}
                          </td>
                          <td>
                            <span
                              className={`state-tag ${row.is_active ? 'live' : 'idle'}`}
                            >
                              {row.is_active ? 'Open' : 'Closed'}
                            </span>
                          </td>
                          <td>{row.visits}</td>
                          <td>{formatDuration(row.total_duration)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {chromeView === 'recent' && (
            <section className="panel">
              <div className="panel-header">
                <h2>Recent Tab Switches (Today)</h2>
                <span className="subtle">{chromeTabs.recentTabs.length} switches</span>
              </div>
              {chromeTabs.recentTabs.length === 0 ? (
                <div className="empty-state">No tab switches recorded today yet.</div>
              ) : (
                <div className="table-wrap">
                  <table className="chrome-table">
                    <thead>
                      <tr>
                        <th>Tab Title</th>
                        <th className="chrome-col-status">Status</th>
                        <th className="chrome-col-clock">Started</th>
                        <th className="chrome-col-clock">Ended</th>
                        <th className="chrome-col-duration">Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chromeTabs.recentTabs.map((t) => (
                        <tr key={t.id}>
                          <td className="chrome-title-cell" title={t.title}>
                            {t.title}
                          </td>
                          <td>
                            <span
                              className={`state-tag ${t.is_active ? 'live' : 'idle'}`}
                            >
                              {t.is_active ? 'Open' : 'Closed'}
                            </span>
                          </td>
                          <td>{formatTime(t.start_time)}</td>
                          <td>{formatTime(t.end_time)}</td>
                          <td>
                            {formatDuration(
                              t.is_active
                                ? Math.max(
                                    0,
                                    nowSec -
                                      Math.max(
                                        chromeTabs.todayStartSec,
                                        t.start_time,
                                      ),
                                  )
                                : t.duration,
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {tab === 'history' && (() => {
        const maxWeekIdx = Math.max(0, historyTrends.weekly.length - 1)
        const activeWeekIdx =
          weekIndex === null ? maxWeekIdx : Math.min(Math.max(0, weekIndex), maxWeekIdx)
        const activeWeek = historyTrends.weekly[activeWeekIdx]

        const maxMonthIdx = Math.max(0, historyTrends.monthly.length - 1)
        const activeMonthIdx =
          monthIndex === null ? maxMonthIdx : Math.min(Math.max(0, monthIndex), maxMonthIdx)
        const activeMonth = historyTrends.monthly[activeMonthIdx]

        const formatWeekLabel = (startStr: string, endStr: string) => {
          const s = new Date(`${startStr}T00:00:00`)
          const e = new Date(`${endStr}T00:00:00`)
          if (s.getMonth() === e.getMonth()) {
            return `${s.toLocaleDateString(undefined, { month: 'short' })} ${s.getDate()}–${e.getDate()}, ${e.getFullYear()}`
          }
          return `${s.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${e.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
        }

        const formatMonthLabel = (monthStart: string) =>
          new Date(`${monthStart}T00:00:00`).toLocaleDateString(undefined, {
            month: 'long',
            year: 'numeric',
          })

        return (
        <>
          <div className="two-col">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Weekly Usage</h2>
                  <span className="subtle">
                    {activeWeek
                      ? `${formatWeekLabel(activeWeek.startDate, activeWeek.endDate)} · Total ${formatDuration(activeWeek.totalMinutes * 60)} · Avg ${formatDuration(activeWeek.avgDailyMinutes * 60)}/day`
                      : 'No data'}
                  </span>
                </div>
                {historyTrends.weekly.length > 0 && (
                  <div className="trend-controls">
                    <button
                      type="button"
                      className="btn trend-btn"
                      aria-label="Previous week"
                      disabled={activeWeekIdx <= 0}
                      onClick={() => setWeekIndex(Math.max(0, activeWeekIdx - 1))}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <input
                      type="range"
                      className="trend-slider"
                      aria-label="Select week"
                      min={0}
                      max={maxWeekIdx}
                      value={activeWeekIdx}
                      onChange={(e) => setWeekIndex(Number(e.target.value))}
                    />
                    <button
                      type="button"
                      className="btn trend-btn"
                      aria-label="Next week"
                      disabled={activeWeekIdx >= maxWeekIdx}
                      onClick={() => setWeekIndex(Math.min(maxWeekIdx, activeWeekIdx + 1))}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={activeWeek?.days ?? []}
                    margin={{ left: 6, right: 8, top: 12, bottom: 20 }}
                  >
                    <CartesianGrid vertical={false} stroke="#f4f4f5" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tickMargin={8}
                      stroke="#71717a"
                      fontSize={11}
                      tickFormatter={(value) => {
                        const d = new Date(`${String(value)}T00:00:00`)
                        return d.toLocaleDateString(undefined, { weekday: 'short' })
                      }}
                    >
                      <Label
                        value="Day"
                        position="bottom"
                        offset={4}
                        fill="#71717a"
                        fontSize={11}
                      />
                    </XAxis>
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      stroke="#71717a"
                      fontSize={11}
                    >
                      <Label
                        value="Minutes"
                        angle={-90}
                        position="insideLeft"
                        style={{ textAnchor: 'middle' }}
                        fill="#71717a"
                        fontSize={11}
                      />
                    </YAxis>
                    <Tooltip
                      formatter={(value) => [
                        formatDuration(Number(value ?? 0) * 60),
                        'Usage',
                      ]}
                      labelFormatter={(value) => {
                        const d = new Date(`${String(value)}T00:00:00`)
                        return d.toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      }}
                      contentStyle={{
                        background: '#ffffff',
                        border: '1px solid #d4d4d8',
                        borderRadius: 6,
                        color: '#18181b',
                        fontSize: 12,
                      }}
                    />
                    {activeWeek && activeWeek.avgDailyMinutes > 0 && (
                      <ReferenceLine
                        y={activeWeek.avgDailyMinutes}
                        stroke="#60a5fa"
                        strokeDasharray="4 4"
                      />
                    )}
                    <Bar
                      isAnimationActive={false}
                      name="Day Total"
                      dataKey="totalMinutes"
                      fill="#2563eb"
                      maxBarSize={28}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Monthly Usage</h2>
                  <span className="subtle">
                    {activeMonth
                      ? `${formatMonthLabel(activeMonth.monthStart)} · Total ${formatDuration(activeMonth.totalMinutes * 60)} · Avg ${formatDuration(activeMonth.avgDailyMinutes * 60)}/day`
                      : 'No data'}
                  </span>
                </div>
                {historyTrends.monthly.length > 0 && (
                  <div className="trend-controls">
                    <button
                      type="button"
                      className="btn trend-btn"
                      aria-label="Previous month"
                      disabled={activeMonthIdx <= 0}
                      onClick={() => setMonthIndex(Math.max(0, activeMonthIdx - 1))}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <input
                      type="range"
                      className="trend-slider"
                      aria-label="Select month"
                      min={0}
                      max={maxMonthIdx}
                      value={activeMonthIdx}
                      onChange={(e) => setMonthIndex(Number(e.target.value))}
                    />
                    <button
                      type="button"
                      className="btn trend-btn"
                      aria-label="Next month"
                      disabled={activeMonthIdx >= maxMonthIdx}
                      onClick={() => setMonthIndex(Math.min(maxMonthIdx, activeMonthIdx + 1))}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={activeMonth?.days ?? []}
                    margin={{ left: 6, right: 8, top: 12, bottom: 20 }}
                  >
                    <CartesianGrid vertical={false} stroke="#f4f4f5" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tickMargin={8}
                      minTickGap={6}
                      stroke="#71717a"
                      fontSize={11}
                      tickFormatter={(value) => {
                        const d = new Date(`${String(value)}T00:00:00`)
                        return String(d.getDate())
                      }}
                    >
                      <Label
                        value="Day of Month"
                        position="bottom"
                        offset={4}
                        fill="#71717a"
                        fontSize={11}
                      />
                    </XAxis>
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      stroke="#71717a"
                      fontSize={11}
                    >
                      <Label
                        value="Minutes"
                        angle={-90}
                        position="insideLeft"
                        style={{ textAnchor: 'middle' }}
                        fill="#71717a"
                        fontSize={11}
                      />
                    </YAxis>
                    <Tooltip
                      formatter={(value) => [
                        formatDuration(Number(value ?? 0) * 60),
                        'Usage',
                      ]}
                      labelFormatter={(value) => {
                        const d = new Date(`${String(value)}T00:00:00`)
                        return d.toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      }}
                      contentStyle={{
                        background: '#ffffff',
                        border: '1px solid #d4d4d8',
                        borderRadius: 6,
                        color: '#18181b',
                        fontSize: 12,
                      }}
                    />
                    {activeMonth && activeMonth.avgDailyMinutes > 0 && (
                      <ReferenceLine
                        y={activeMonth.avgDailyMinutes}
                        stroke="#60a5fa"
                        strokeDasharray="4 4"
                      />
                    )}
                    <Bar
                      isAnimationActive={false}
                      name="Day Total"
                      dataKey="totalMinutes"
                      fill="#2563eb"
                      maxBarSize={14}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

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
              <div className="summary-label">Active Focus ({dayData.date})</div>
              <div className="summary-value">
                {formatDuration(dayData.totalFocusSeconds ?? 0)}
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
                      <Bar
                        isAnimationActive={false}
                        dataKey="minutes"
                        fill="#2563eb"
                        radius={[0, 4, 4, 0]}
                      />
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
                        <th>Focus</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dayData.appTotals.map((row) => (
                        <tr key={row.app_key}>
                          <td>
                            <AppNameCell
                              name={getFriendlyAppName(row)}
                              exeName={row.app_name}
                              iconUrl={row.icon_url}
                            />
                          </td>
                          <td>{row.session_count}</td>
                          <td>{formatDuration(row.focus_duration ?? 0)}</td>
                          <td>{formatDuration(row.total_duration)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          <section className="panel">
            <div className="panel-header">
              <h2>Chrome Tabs ({dayData.date})</h2>
              <span className="subtle">
                {dayData.chromeTabs.tabTotals.length} unique tabs
              </span>
            </div>
            {dayData.chromeTabs.tabTotals.length === 0 ? (
              <div className="empty-state">
                No Chrome tabs recorded for {dayData.date}.
              </div>
            ) : (
              <div className="table-wrap">
                <table className="chrome-table">
                  <thead>
                    <tr>
                      <th>Tab Title</th>
                      <th className="chrome-col-switches">Visits</th>
                      <th className="chrome-col-duration">Total Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dayData.chromeTabs.tabTotals.slice(0, 40).map((tabRow) => (
                      <tr key={tabRow.title}>
                        <td className="chrome-title-cell" title={tabRow.title}>
                          {tabRow.title}
                        </td>
                        <td>{tabRow.visits}</td>
                        <td>{formatDuration(tabRow.total_duration)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
        )
      })()}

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
                      <td>
                        <AppNameCell
                          name={getFriendlyAppName(s)}
                          exeName={s.app_name}
                          iconUrl={s.icon_url}
                          isFocused={dashboard.focusedAppKey === s.app_key && s.is_active === 1}
                        />
                      </td>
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

      {tab === 'info' && (
        <div className="info-page">
          <section className="panel info-hero">
            <div className="info-hero-main">
              <img
                src="./icon.png"
                alt="TraceTime logo"
                width={52}
                height={52}
                style={{ objectFit: 'contain', flexShrink: 0 }}
              />
              <div>
                <h2>TraceTime &mdash; Info &amp; Contact</h2>
                <p className="info-hero-desc">
                  Built by Aayush Raj for lightweight, local-first Windows screen
                  time tracking. Found a bug, missing detection, or have a
                  feature request? Reach out directly using any option below.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn"
              onClick={() =>
                handleOpenExternal(
                  'https://github.com/Aayush-Raj-01/Desktop-digital-wellbeing/issues',
                )
              }
            >
              GitHub Issues
              <ExternalLink size={14} />
            </button>
          </section>

          <div className="info-contact-grid">
            <section className="panel info-card">
              <div className="info-card-head">
                <span className="info-badge info-badge-insta" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </span>
                <div>
                  <h3>Instagram</h3>
                  <span className="subtle">@rashmalaiog</span>
                </div>
              </div>
              <p className="info-card-body">
                Send a DM for quick feedback, questions, or UI suggestions.
              </p>
              <div className="info-card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    handleOpenExternal('https://www.instagram.com/rashmalaiog/')
                  }
                >
                  Open Instagram
                  <ExternalLink size={14} />
                </button>
              </div>
            </section>

            <section className="panel info-card">
              <div className="info-card-head">
                <span className="info-badge info-badge-mail" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <div>
                  <h3>Email</h3>
                  <span className="subtle">aush110804@gmail.com</span>
                </div>
              </div>
              <p className="info-card-body">
                Best for detailed bug reports, screenshots, or attaching logs.
              </p>
              <div className="info-card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    handleOpenExternal('mailto:aush110804@gmail.com')
                  }
                >
                  Send Email
                  <ExternalLink size={14} />
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => void handleCopyEmail()}
                >
                  {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
                  {copiedEmail ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </section>

            <section className="panel info-card">
              <div className="info-card-head">
                <span className="info-badge info-badge-linkedin" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect x="2" y="9" width="4" height="12" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </span>
                <div>
                  <h3>LinkedIn</h3>
                  <span className="subtle">in/aayush-raj-a70a63272</span>
                </div>
              </div>
              <p className="info-card-body">
                Connect or message for feedback, collaboration, or updates.
              </p>
              <div className="info-card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    handleOpenExternal(
                      'https://www.linkedin.com/in/aayush-raj-a70a63272/',
                    )
                  }
                >
                  Open LinkedIn
                  <ExternalLink size={14} />
                </button>
              </div>
            </section>
          </div>

          <section className="panel info-note">
            <h3>When Reporting an Issue</h3>
            <p className="info-card-body">
              Include what happened, your Windows version, and (if relevant) the
              tracker log stored locally at <code>%APPDATA%\TraceTime\tracker.log</code>.
              All tracked usage stays privately on your device inside SQLite.
            </p>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
