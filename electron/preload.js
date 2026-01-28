'use strict'

const { contextBridge, ipcRenderer, shell } = require('electron')

/* =========================
   ELECTRON API
   ========================= */

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,

  send: (channel, data) => ipcRenderer.send(channel, data),

  on: (channel, callback) => {
    ipcRenderer.on(channel, (_, data) => callback(data))
  },

  off: (channel, callback) => {
    ipcRenderer.removeListener(channel, callback)
  },

  invoke: (channel, data) => ipcRenderer.invoke(channel, data),

  openExternal: url => shell.openExternal(url)
})

/* =========================
   THEMES
   ========================= */

contextBridge.exposeInMainWorld('themeAPI', {
  listThemes: () => ipcRenderer.invoke('themes:list'),
  readTheme: name => ipcRenderer.invoke('themes:read', name)
})

/* =========================
   NOTIFICATIONS
   ========================= */

contextBridge.exposeInMainWorld('notifyAPI', {
  windows: opts => ipcRenderer.invoke('notify:windows', opts)
})

/* =========================
   SETTINGS (electron-store via main)
   ========================= */

contextBridge.exposeInMainWorld('settingsAPI', {
  getAll: () => ipcRenderer.invoke('settings:getAll'),
  get: key => ipcRenderer.invoke('settings:get', key),
  set: (key, value) =>
    ipcRenderer.invoke('settings:set', { key, value })
})
