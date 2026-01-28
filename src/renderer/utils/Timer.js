const state = {
  round: 1,
  totalWorkRounds: 0,

  // defaults (real values hydrated from electron-store)
  workRounds: 4,
  tickSounds: false,
  tickSoundsDuringBreak: true,
  timeLongBreak: 15,
  timeShortBreak: 5,
  timeWork: 25,
  volume: 100,

  globalShortcuts: {},

  currentRound: 'work'
}

const getters = {
  round: s => s.round,
  totalWorkRounds: s => s.totalWorkRounds,

  workRounds: s => s.workRounds,
  tickSounds: s => s.tickSounds,
  tickSoundsDuringBreak: s => s.tickSoundsDuringBreak,

  timeLongBreak: s => s.timeLongBreak,
  timeShortBreak: s => s.timeShortBreak,
  timeWork: s => s.timeWork,

  volume: s => s.volume,
  currentRound: s => s.currentRound,

  globalShortcuts: s => s.globalShortcuts
}

const mutations = {
  INIT_FROM_STORE(state, payload) {
    Object.assign(state, payload)
  },

  SET_VALUE(state, { key, value }) {
    state[key] = value
  },

  SET_GLOBAL_SHORTCUTS(state, shortcuts) {
    state.globalShortcuts = shortcuts
  },

  INCREMENT_ROUND(state) {
    state.round++
  },

  RESET_ROUND(state) {
    state.round = 1
  },

  INCREMENT_TOTAL_WORK_ROUNDS(state) {
    state.totalWorkRounds++
  },

  SET_CURRENT_ROUND(state, round) {
    state.currentRound = round
  }
}

const actions = {
  /**
   * Called once on app startup
   */
  async init({ commit }) {
    const settings = await window.settingsAPI.getAll()
    commit('INIT_FROM_STORE', settings)
  },

  /**
   * Generic setter for simple settings
   */
  setValue({ commit }, { key, value }) {
    commit('SET_VALUE', { key, value })
    window.settingsAPI.set(key, value)
  },

  /**
   * Global shortcuts (THIS WAS MISSING)
   */
  setGlobalShortcuts({ commit }, shortcuts) {
    commit('SET_GLOBAL_SHORTCUTS', shortcuts)
    window.settingsAPI.set('globalShortcuts', shortcuts)

    // tell main process to re-register shortcuts
    if (window.electronAPI) {
      window.electronAPI.send('reload-global-shortcuts', shortcuts)
    }
  },

  incrementRound({ commit }) {
    commit('INCREMENT_ROUND')
  },

  resetRound({ commit }) {
    commit('RESET_ROUND')
  },

  incrementTotalWorkRounds({ commit }) {
    commit('INCREMENT_TOTAL_WORK_ROUNDS')
  },

  setCurrentRound({ commit }, round) {
    commit('SET_CURRENT_ROUND', round)
  }
}

export default {
  namespaced: false,
  state,
  getters,
  mutations,
  actions
}
