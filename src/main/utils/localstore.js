'use strict'

const Store = require('electron-store')

const store = new Store({
  name: 'pomotroid'
})

function get(key) {
  return store.get(key)
}

function set(key, value) {
  store.set(key, value)
}

function getAll() {
  return store.store
}

module.exports = {
  get,
  set,
  getAll,
  store
}
