import Vue from 'vue'
import Vuex from 'vuex'

import { modules } from './modules'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    os: null
  },

  getters: {
    os: state => state.os
  },

  mutations: {
    SET_OS(state, os) {
      state.os = os
    }
  },

  actions: {
    initOS({ commit }) {
      // MUST come from preload (contextBridge), never from process.platform
      if (window.electronAPI?.platform) {
        commit('SET_OS', window.electronAPI.platform)
      }
    }
  },

  modules,

  strict: process.env.NODE_ENV !== 'production'
})
