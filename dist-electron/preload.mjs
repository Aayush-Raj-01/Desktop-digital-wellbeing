"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args) {
    const [channel, listener] = args;
    return electron.ipcRenderer.on(channel, (event, ...args2) => listener(event, ...args2));
  },
  off(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.off(channel, ...omit);
  },
  send(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.send(channel, ...omit);
  },
  invoke(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.invoke(channel, ...omit);
  }
  // You can expose other APTs you need here.
  // ...
});
electron.contextBridge.exposeInMainWorld("traceTime", {
  getStatus: () => electron.ipcRenderer.invoke("tracker:status"),
  startTracker: () => electron.ipcRenderer.invoke("tracker:start"),
  stopTracker: () => electron.ipcRenderer.invoke("tracker:stop"),
  getAutoStart: () => electron.ipcRenderer.invoke("app:get-autostart"),
  setAutoStart: (enabled) => electron.ipcRenderer.invoke("app:set-autostart", enabled),
  getDashboard: () => electron.ipcRenderer.invoke("db:get-dashboard"),
  getDayData: (dateStr) => electron.ipcRenderer.invoke("db:get-day-data", dateStr),
  getHistoryTrends: () => electron.ipcRenderer.invoke("db:get-history-trends"),
  getChromeTabs: () => electron.ipcRenderer.invoke("db:get-chrome-tabs"),
  getIgnoredProcesses: () => electron.ipcRenderer.invoke("ignore:get"),
  saveIgnoredProcesses: (entries) => electron.ipcRenderer.invoke("ignore:save", entries),
  onTrackerEvent: (callback) => {
    const listener = (_, evt) => callback(evt);
    electron.ipcRenderer.on("tracker:event", listener);
    return () => electron.ipcRenderer.off("tracker:event", listener);
  },
  onStatusChanged: (callback) => {
    const listener = (_, s) => callback(s);
    electron.ipcRenderer.on("tracker:status-changed", listener);
    return () => electron.ipcRenderer.off("tracker:status-changed", listener);
  }
});
