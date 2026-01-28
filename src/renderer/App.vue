<template>
  <div id="app">
    <app-titlebar />

    <transition name="slide-left" mode="out-in">
      <app-drawer v-if="drawerOpen" />
    </transition>

    <app-timer />

    <app-notification-win
      v-if="os === 'win32' && notifications"
    />
    <app-notification
      v-else-if="os !== 'win32' && notifications"
    />
  </div>
</template>

<script>
import appDrawer from "@/components/drawer/Drawer.vue"
import appNotification from "@/components/notification/Notification.vue"
import appNotificationWin from "@/components/notification/Notification-win.vue"
import appTimer from "@/components/timer/Timer.vue"
import appTitlebar from "@/components/Titlebar.vue"
import themer from "@/utils/Themer"

export default {
  name: "pomotroid",

  components: {
    appDrawer,
    appNotification,
    appNotificationWin,
    appTimer,
    appTitlebar
  },

  computed: {
    drawerOpen() {
      return this.$store.getters.drawerOpen
    },

    notifications() {
      return this.$store.getters.notifications
    },

    os() {
      return this.$store.getters.os
    },

    theme() {
      return this.$store.getters.theme
    }
  },

  async created() {
    try {
      await themer.load()

      this.applyTheme(this.theme || 'Pomotroid')
    } catch (err) {
      console.warn('[Themer] failed to load themes:', err)
    }
  },

  watch: {
    theme: {
      immediate: true,
      handler(newTheme) {
        this.applyTheme(newTheme || 'Pomotroid')
      }
    }
  },

  methods: {
    applyTheme(themeName) {
      if (!themeName) return

      try {
        themer.apply(themeName)
      } catch (err) {
        console.warn('[Themer] failed to apply theme:', err)
      }
    }
  }
}
</script>

<style lang="scss">
#app {
  position: relative;
  height: 100vh;
  overflow: hidden;
  animation: fade-in 0.5s ease forwards;
}
</style>