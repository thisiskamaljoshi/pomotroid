<template></template>

<script>
export default {
  computed: {
    autoStartWorkTimer() {
      return this.$store.getters.autoStartWorkTimer
    },
    autoStartBreakTimer() {
      return this.$store.getters.autoStartBreakTimer
    },
    currentRound() {
      return this.$store.getters.currentRound
    },
    round() {
      return this.$store.getters.round
    },
    workRounds() {
      return this.$store.getters.workRounds
    }
  },

  methods: {
    onTimerCompleted() {
      let nextRound = this.currentRound
      let onBreak = false

      if (this.currentRound === 'work' && this.round >= this.workRounds) {
        nextRound = 'long-break'
        this.$store.dispatch('incrementTotalWorkRounds')
        onBreak = true

      } else if (this.currentRound === 'work') {
        nextRound = 'short-break'
        this.$store.dispatch('incrementTotalWorkRounds')
        onBreak = true

      } else if (this.currentRound === 'short-break') {
        nextRound = 'work'
        this.$store.dispatch('incrementRound')

      } else if (this.currentRound === 'long-break') {
        nextRound = 'work'
        this.$store.dispatch('resetRound')
      }

      this.$store.dispatch('setCurrentRound', nextRound)
      window.electronAPI.send('onBreak', onBreak)

      this.$emit('timer-init', {
        auto:
          nextRound === 'work'
            ? this.autoStartWorkTimer
            : this.autoStartBreakTimer
      })
    }
  },

  mounted() {
    window.electronAPI.on('timer-completed', this.onTimerCompleted)
  },

  beforeDestroy() {
    window.electronAPI.off('timer-completed', this.onTimerCompleted)
  }
}
</script>
