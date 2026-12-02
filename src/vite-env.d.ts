/// <reference types="vite/client" />

export interface ActiveAppRow {
  id: number
  app_name: string
  app_key: string
  start_time: number
  process_count: number
}

export interface AppTotalRow {
  app_key: string
  app_name: string
  session_count: number
  total_duration: number
  is_active: number
}

export interface SessionRow {
  id: number
  app_name: string
  app_key: string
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
}

export interface DayAppTotalRow {
  app_key: string
  app_name: string
  session_count: number
  total_duration: number
}

export interface DayData {
  date: string
  totalOpenSeconds: number
  appTotals: DayAppTotalRow[]
  sessions: SessionRow[]
}

declare global {
  interface Window {
    traceTime: {
      getStatus: () => Promise<{ running: boolean; pid: number | null }>
      startTracker: () => Promise<{ running: boolean; pid: number | null }>
      stopTracker: () => Promise<void>
      getDashboard: () => Promise<DashboardData>
      getDayData: (dateStr: string) => Promise<DayData>
      getIgnoredProcesses: () => Promise<string[]>
      saveIgnoredProcesses: (entries: string[]) => Promise<string[]>
      onTrackerEvent: (callback: (event: Record<string, unknown>) => void) => () => void
      onStatusChanged: (callback: (status: { running: boolean; code?: number }) => void) => () => void
    }
  }
}
