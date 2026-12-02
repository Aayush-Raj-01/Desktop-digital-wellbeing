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
  getDashboard: () => electron.ipcRenderer.invoke("db:get-dashboard"),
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
