import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },

  // You can expose other APTs you need here.
  // ...
})

contextBridge.exposeInMainWorld('traceTime', {
  getStatus: () => ipcRenderer.invoke('tracker:status'),
  startTracker: () => ipcRenderer.invoke('tracker:start'),
  stopTracker: () => ipcRenderer.invoke('tracker:stop'),
  getAutoStart: () => ipcRenderer.invoke('app:get-autostart'),
  setAutoStart: (enabled: boolean) => ipcRenderer.invoke('app:set-autostart', enabled),
  getDashboard: () => ipcRenderer.invoke('db:get-dashboard'),
  getDayData: (dateStr: string) => ipcRenderer.invoke('db:get-day-data', dateStr),
  getHistoryTrends: () => ipcRenderer.invoke('db:get-history-trends'),
  getChromeTabs: () => ipcRenderer.invoke('db:get-chrome-tabs'),
  getIgnoredProcesses: () => ipcRenderer.invoke('ignore:get'),
  saveIgnoredProcesses: (entries: string[]) => ipcRenderer.invoke('ignore:save', entries),
  getUpdateReady: () => ipcRenderer.invoke('app:get-update-ready'),
  restartAndUpdate: () => ipcRenderer.invoke('app:restart-and-update'),
  openExternal: (url: string) => ipcRenderer.invoke('app:open-external', url),
  onUpdateReady: (callback: (version: string) => void) => {
    const listener = (_: unknown, version: string) => callback(version)
    ipcRenderer.on('app:update-ready', listener)
    return () => ipcRenderer.off('app:update-ready', listener)
  },
  onTrackerEvent: (callback: (event: Record<string, unknown>) => void) => {
    const listener = (_: unknown, evt: Record<string, unknown>) => callback(evt)
    ipcRenderer.on('tracker:event', listener)
    return () => ipcRenderer.off('tracker:event', listener)
  },
  onStatusChanged: (callback: (status: { running: boolean; code?: number }) => void) => {
    const listener = (_: unknown, s: { running: boolean; code?: number }) => callback(s)
    ipcRenderer.on('tracker:status-changed', listener)
    return () => ipcRenderer.off('tracker:status-changed', listener)
  },
})
