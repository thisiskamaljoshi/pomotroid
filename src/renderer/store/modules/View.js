const state = {
  currentDrawer: 'appDrawerTimer',
  drawerOpen: false,

  autoStartWorkTimer: true,
  autoStartBreakTimer: true,

  alwaysOnTop: false,
  breakAlwaysOnTop: false,
  minToTray: false,
  minToTrayOnClose: false,

  notifications: true,
  theme: 'Pomotroid'
}

const getters = {
  autoStartWorkTimer: s => s.autoStartWorkTimer,
  autoStartBreakTimer: s => s.autoStartBreakTimer,

  currentDrawer: s => s.currentDrawer,
  drawerOpen: s => s.drawerOpen,

  alwaysOnTop: s => s.alwaysOnTop,
  breakAlwaysOnTop: s => s.breakAlwaysOnTop,
  minToTray: s => s.minToTray,
  minToTrayOnClose: s => s.minToTrayOnClose,

  notifications: s => s.notifications,
  theme: s => s.theme
}

const mutations = {
  SET_VIEW_STATE(state, { key, val }) {
    state[key] = val
  },

  HYDRATE_VIEW_STATE(state, settings = {}) {
    Object.keys(state).forEach(key => {
      if (settings[key] !== undefined) {
        state[key] = settings[key]
      }
    })
  },

  TOGGLE_DRAWER(state) {
    state.drawerOpen = !state.drawerOpen
  }
}

const actions = {
  async initView({ commit }) {
    const settings = await window.electronAPI.invoke('settings:getAll')
    commit('HYDRATE_VIEW_STATE', settings)
  },

  setViewState({ commit }, payload) {
    commit('SET_VIEW_STATE', payload)

    window.electronAPI.send('settings:set', {
      key: payload.key,
      value: payload.val
    })
  },

  toggleDrawer({ commit }) {
    commit('TOGGLE_DRAWER')
  }
}

export default {
  state,
  getters,
  mutations,
  actions
}