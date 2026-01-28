const state = {
  round: 1,
  totalWorkRounds: 0,

  // defaults only — real values come from IPC init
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
  workRounds: s => s.workRounds,
  tickSounds: s => s.tickSounds,
  tickSoundsDuringBreak: s => s.tickSoundsDuringBreak,
  totalWorkRounds: s => s.totalWorkRounds,
  timeLongBreak: s => s.timeLongBreak,
  timeShortBreak: s => s.timeShortBreak,
  timeWork: s => s.timeWork,
  currentRound: s => s.currentRound,
  volume: s => s.volume,
  globalShortcuts: s => s.globalShortcuts
}

const mutations = {
  INIT_FROM_STORE(state, payload) {
    Object.assign(state, payload)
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

  SET_CURRENT_ROUND(state, val) {
    state.currentRound = val
  },

  SET_VALUE(state, { key, value }) {
    state[key] = value
  }
}

const actions = {
  async init({ commit }) {
    const data = await window.settingsAPI.getAll()
    commit('INIT_FROM_STORE', data)
  },

  setValue({ commit }, { key, value }) {
    commit('SET_VALUE', { key, value })
    window.settingsAPI.set(key, value)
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
  state,
  getters,
  mutations,
  actions
}
