'use strict'

const Store = require('electron-store')

const defaults = {
  alwaysOnTop: false,
  breakAlwaysOnTop: false,
  autoStartWorkTimer: true,
  autoStartBreakTimer: true,
  minToTray: false,
  minToTrayOnClose: false,
  notifications: true,
  workRounds: 4,
  theme: 'Pomotroid',
  tickSounds: false,
  tickSoundsDuringBreak: true,
  timeLongBreak: 15,
  timeShortBreak: 5,
  timeWork: 25,
  volume: 100,
  globalShortcuts: {
    'call-timer-toggle': 'Control+F1',
    'call-timer-reset': 'Control+F2',
    'call-timer-skip': 'Control+F3'
  }
}

function createLocalStore() {
  return new Store({
    name: 'user-preferences',
    defaults
  })
}

module.exports = {
  createLocalStore,
  defaults
}
