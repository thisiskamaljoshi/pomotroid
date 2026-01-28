<template></template>

<script>
export default {
  name: 'Notification-win',

  computed: {
    timeLongBreak() {
      return this.$store.getters.timeLongBreak
    },
    timeShortBreak() {
      return this.$store.getters.timeShortBreak
    },
    timeWork() {
      return this.$store.getters.timeWork
    }
  },

  methods: {
    notifyLongBreak() {
      window.notifyAPI.windows({
        message: `Begin a ${this.timeLongBreak} minute long break.`,
        icon: 'icon--blue.png'
      })
    },

    notifyShortBreak() {
      window.notifyAPI.windows({
        message: `Begin a ${this.timeShortBreak} minute short break.`,
        icon: 'icon--green.png'
      })
    },

    notifyWork() {
      window.notifyAPI.windows({
        title: 'Break Finished',
        message: `Begin focusing for ${this.timeWork} minutes.`
      })
    }
  },

  mounted() {
    const api = window.electronAPI

    api.on('timer-ready-long-break', this.notifyLongBreak)
    api.on('timer-ready-short-break', this.notifyShortBreak)
    api.on('timer-ready-work', this.notifyWork)
  },

  beforeDestroy() {
    const api = window.electronAPI

    api.off('timer-ready-long-break', this.notifyLongBreak)
    api.off('timer-ready-short-break', this.notifyShortBreak)
    api.off('timer-ready-work', this.notifyWork)
  }
}
</script>
