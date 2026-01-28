'use strict'

/* =======================
   CORE IMPORTS
   ======================= */

const path = require('path')
const fs = require('fs')

const {
  app,
  BrowserWindow,
  ipcMain,
  globalShortcut,
  Tray,
  Menu
} = require('electron')

const { initialize, enable } = require('@electron/remote/main')
const notifier = require('node-notifier')

const { logger } = require('../src/main/utils/logger')
const { createLocalStore } = require('../src/main/localStore.js')
const localStore = createLocalStore()
const { init: websocketInit } = require('../src/main/sockets')

initialize()

/* =======================
   ENV
   ======================= */

const isDev = process.env.NODE_ENV === 'development'

global.__static = isDev
  ? path.join(__dirname, '../src/renderer/public')
  : path.join(__dirname, 'public')

let mainWindow = null
let tray = null

/* =======================
   WINDOW URL
   ======================= */

const winURL = isDev
  ? 'http://localhost:5173'
  : `file://${path.join(__dirname, '../dist/renderer/index.html')}`

app.disableHardwareAcceleration()

/* =======================
   HELPERS
   ======================= */

function broadcast(channel, payload) {
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send(channel, payload)
  }
}

/* =======================
   APP LIFECYCLE
   ======================= */

app.whenReady().then(() => {
  logger.info('app ready', {
    env: process.env.NODE_ENV,
    url: winURL
  })

  createWindow()

  if (localStore.get('minToTray')) createTray()

  mainWindow.setAlwaysOnTop(!!localStore.get('alwaysOnTop'))
  mainWindow.setMenu(null)

  loadGlobalShortcuts(localStore.get('globalShortcuts') || {})

  websocketInit(1314)

  // 🔑 DevTools shortcut
  globalShortcut.register('Control+Shift+I', () => {
    mainWindow?.webContents.toggleDevTools()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (!mainWindow) createWindow()
})

/* =======================
   IPC — WINDOW CONTROLS
   ======================= */

ipcMain.on('window-close', () => {
  if (!mainWindow) return

  if (localStore.get('minToTrayOnClose')) {
    mainWindow.hide()
  } else {
    mainWindow.close()
  }
})

ipcMain.on('window-minimize', (_, minToTray) => {
  if (!mainWindow) return
  minToTray ? mainWindow.hide() : mainWindow.minimize()
})

/* =======================
   SETTINGS IPC
   ======================= */

ipcMain.handle('settings:getAll', () => localStore.store)
ipcMain.handle('settings:get', (_, key) => localStore.get(key))
ipcMain.handle('settings:set', (_, { key, value }) => {
  localStore.set(key, value)
  return true
})

ipcMain.on('reload-global-shortcuts', (_, shortcuts) => {
  globalShortcut.unregisterAll()
  loadGlobalShortcuts(shortcuts)
})

/* =======================
   THEMES
   ======================= */

function getThemeDirectories() {
  const localDir = path.join(__static, 'themes')
  const userDir = path.join(app.getPath('userData'), 'themes')

  if (!fs.existsSync(userDir)) {
    fs.mkdirSync(userDir, { recursive: true })
  }

  return [localDir, userDir]
}

ipcMain.handle('themes:list', async () => {
  const themes = []

  for (const dir of getThemeDirectories()) {
    if (!fs.existsSync(dir)) continue
    for (const file of fs.readdirSync(dir)) {
      if (file.endsWith('.json')) themes.push(file)
    }
  }

  return themes
})

ipcMain.handle('themes:read', async (_, fileName) => {
  for (const dir of getThemeDirectories()) {
    const fullPath = path.join(dir, fileName)
    if (fs.existsSync(fullPath)) {
      return fs.readFileSync(fullPath, 'utf8')
    }
  }
  throw new Error(`Theme not found: ${fileName}`)
})

/* =======================
   NOTIFICATIONS
   ======================= */

ipcMain.handle('notify:windows', async (_, opts) => {
  notifier.notify({
    title: opts.title || 'Pomotroid',
    message: opts.message,
    icon: opts.icon
      ? path.join(__static, opts.icon)
      : path.join(__static, 'icon.png'),
    sound: false
  })
})

/* =======================
   WINDOW CREATION
   ======================= */

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 520,
    height: 720,
    resizable: true,
    backgroundColor: '#2F384B',
    icon: path.join(__static, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  enable(mainWindow.webContents)

  mainWindow.loadURL(winURL)

  // 🔥 DevTools ALWAYS in dev
  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  }

  // 🔎 Right-click → Inspect
  mainWindow.webContents.on('context-menu', (_, params) => {
    Menu.buildFromTemplate([
      {
        label: 'Inspect Element',
        click: () =>
          mainWindow.webContents.inspectElement(params.x, params.y)
      }
    ]).popup()
  })

  mainWindow.on('closed', () => (mainWindow = null))
}

/* =======================
   SHORTCUTS + TRAY
   ======================= */

function loadGlobalShortcuts(shortcuts = {}) {
  for (const key in shortcuts) {
    globalShortcut.register(shortcuts[key], () =>
      broadcast(key)
    )
  }
}

function createTray() {
  tray = new Tray(path.join(__static, 'icon.png'))

  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'View', click: toggleWindow },
      { label: 'Exit', click: () => app.quit() }
    ])
  )

  tray.on('click', toggleWindow)
}

function toggleWindow() {
  if (!mainWindow) return createWindow()
  mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show()
}
