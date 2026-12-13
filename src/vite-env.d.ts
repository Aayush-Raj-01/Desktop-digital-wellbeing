/// <reference types="vite/client" />

export interface ActiveAppRow {
  id: number
  app_name: string
  app_key: string
  display_name?: string
  icon_url?: string | null
  start_time: number
  process_count: number
}

export interface AppTotalRow {
  app_key: string
  app_name: string
  display_name?: string
  icon_url?: string | null
  session_count: number
  total_duration: number
  focus_duration?: number
  is_active: number
}

export interface SessionRow {
  id: number
  app_name: string
  app_key: string
  display_name?: string
  icon_url?: string | null
  start_time: number
  end_time: number | null
  duration: number | null
  is_active: number
  process_count: number
}

export interface TodayInterval {
  start_time: number
  end_time: number | null
  is_active: number
}

export interface DashboardData {
  activeApps: ActiveAppRow[]
  appTotals: AppTotalRow[]
  recentSessions: SessionRow[]
  todayStartSec: number
  todayIntervals: TodayInterval[]
  todayFocusIntervals?: TodayInterval[]
  focusedAppKey?: string | null
}

export interface DayAppTotalRow {
  app_key: string
  app_name: string
  display_name?: string
  icon_url?: string | null
  session_count: number
  total_duration: number
  focus_duration?: number
}

export interface DayData {
  date: string
  totalOpenSeconds: number
  totalFocusSeconds?: number
  appTotals: DayAppTotalRow[]
  sessions: SessionRow[]
  chromeTabs: {
    tabTotals: ChromeTabTotal[]
    recentTabs: ChromeTabRow[]
  }
}

export interface HistoryDayPoint {
  date: string
  totalMinutes: number
}

export interface HistoryWeekBucket {
  startDate: string
  endDate: string
  totalMinutes: number
  avgDailyMinutes: number
  days: HistoryDayPoint[]
}

export interface HistoryMonthBucket {
  monthStart: string
  totalMinutes: number
  avgDailyMinutes: number
  days: HistoryDayPoint[]
}

export interface HistoryTrendsData {
  weekly: HistoryWeekBucket[]
  monthly: HistoryMonthBucket[]
}

export interface ChromeTabActive {
  id: number
  hwnd: number
  title: string
  is_focused: number
  start_time: number
}

export interface ChromeTabTotal {
  title: string
  visits: number
  is_active: number
  total_duration: number
}

export interface ChromeTabRow {
  id: number
  hwnd: number
  title: string
  is_focused: number
  start_time: number
  end_time: number | null
  duration: number
  is_active: number
}

export interface ChromeTabsData {
  activeTabs: ChromeTabActive[]
  tabTotals: ChromeTabTotal[]
  recentTabs: ChromeTabRow[]
  todayStartSec: number
}

declare global {
  interface Window {
    traceTime: {
      getStatus: () => Promise<{ running: boolean; pid: number | null }>
      startTracker: () => Promise<{ running: boolean; pid: number | null }>
      stopTracker: () => Promise<void>
      getAutoStart: () => Promise<boolean>
      setAutoStart: (enabled: boolean) => Promise<boolean>
      getDashboard: () => Promise<DashboardData>
      getDayData: (dateStr: string) => Promise<DayData>
      getHistoryTrends: () => Promise<HistoryTrendsData>
      getChromeTabs: () => Promise<ChromeTabsData>
      getIgnoredProcesses: () => Promise<string[]>
      saveIgnoredProcesses: (entries: string[]) => Promise<string[]>
      getUpdateReady: () => Promise<string | null>
      restartAndUpdate: () => Promise<void>
      openExternal: (url: string) => Promise<void>
      onUpdateReady: (callback: (version: string) => void) => () => void
      onTrackerEvent: (callback: (event: Record<string, unknown>) => void) => () => void
      onStatusChanged: (callback: (status: { running: boolean; code?: number }) => void) => () => void
    }
  }
}
