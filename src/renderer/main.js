import Vue from 'vue'
import App from './App.vue'
import store from './store'

Vue.config.productionTip = false

async function bootstrap() {
  // OS from preload
  store.dispatch('initOS')

  // View state
  store.dispatch('initView')

  // Timer + settings (electron-store hydration)
  await store.dispatch('init')

  new Vue({
    store,
    render: h => h(App)
  }).$mount('#app')
}

bootstrap()
