<template>
  <div class="Container">
    <p class="Drawer-heading">Timer</p>

    <!-- Focus -->
    <div class="Setting-wrapper">
      <p class="Setting-title">Focus</p>
      <p class="Setting-value">{{ localTimeWork + ':00' }}</p>
      <div class="Slider-wrapper">
        <input
          type="range"
          min="1"
          :max="maxTime"
          step="1"
          class="Slider Slider--red"
          v-model.number="localTimeWork"
        />
        <div
          class="Slider-bar Slider-bar--red"
          :style="{ width: calcPercentage(localTimeWork, maxTime) + '%' }"
        />
      </div>
    </div>

    <!-- Short Break -->
    <div class="Setting-wrapper">
      <p class="Setting-title">Short Break</p>
      <p class="Setting-value">{{ localTimeShortBreak + ':00' }}</p>
      <div class="Slider-wrapper">
        <input
          type="range"
          min="1"
          :max="maxTime"
          step="1"
          class="Slider Slider--green"
          v-model.number="localTimeShortBreak"
        />
        <div
          class="Slider-bar Slider-bar--green"
          :style="{ width: calcPercentage(localTimeShortBreak, maxTime) + '%' }"
        />
      </div>
    </div>

    <!-- Long Break -->
    <div class="Setting-wrapper">
      <p class="Setting-title">Long Break</p>
      <p class="Setting-value">{{ localTimeLongBreak + ':00' }}</p>
      <div class="Slider-wrapper">
        <input
          type="range"
          min="1"
          :max="maxTime"
          step="1"
          class="Slider Slider--blue"
          v-model.number="localTimeLongBreak"
        />
        <div
          class="Slider-bar Slider-bar--blue"
          :style="{ width: calcPercentage(localTimeLongBreak, maxTime) + '%' }"
        />
      </div>
    </div>

    <!-- Rounds -->
    <div class="Setting-wrapper">
      <p class="Setting-title">Rounds</p>
      <p class="Setting-value">{{ localWorkRounds }}</p>
      <div class="Slider-wrapper">
        <input
          type="range"
          min="1"
          :max="maxRounds"
          step="1"
          class="Slider"
          v-model.number="localWorkRounds"
        />
        <div
          class="Slider-bar Slider-bar--blueGrey"
          :style="{ width: calcRoundPercentage(localWorkRounds, maxRounds) + '%' }"
        />
      </div>
    </div>

    <div class="Setting-wrapper">
      <p class="TextButton" @click="resetDefaults">Reset Defaults</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Drawer-timer',

  data() {
    return {
      localTimeLongBreak: 0,
      localTimeShortBreak: 0,
      localTimeWork: 0,
      localWorkRounds: 0,
      maxTime: 90,
      maxRounds: 12
    }
  },

  computed: {
    currentRound() {
      return this.$store.getters.currentRound
    },
    timeLongBreak() {
      return this.$store.getters.timeLongBreak
    },
    timeShortBreak() {
      return this.$store.getters.timeShortBreak
    },
    timeWork() {
      return this.$store.getters.timeWork
    },
    workRounds() {
      return this.$store.getters.workRounds
    }
  },

  methods: {
    calcPercentage(val, max) {
      return (val / max) * 100
    },

    calcRoundPercentage(val, max) {
      const percentage = (val / max) * 100
      if (percentage > 25 && percentage < 34) return percentage - 6
      if (percentage > 33 && percentage < 66) return percentage - 5.5
      if (percentage > 50) return percentage - 4
      return percentage - 7
    },

    checkToResetTimer(setting) {
      if (this.currentRound === setting) {
        window.electronAPI.send('timer:init', { auto: false })
        window.electronAPI.send('timer:reset')
      }
    },

    initTimes() {
      this.localTimeLongBreak = this.timeLongBreak
      this.localTimeShortBreak = this.timeShortBreak
      this.localTimeWork = this.timeWork
      this.localWorkRounds = this.workRounds
    },

    resetDefaults() {
      this.$store.dispatch('resetDefaults')
      this.initTimes()
      window.electronAPI.send('timer:init', { auto: false })
      window.electronAPI.send('timer:reset')
    }
  },

  mounted() {
    this.initTimes()
  },

  watch: {
    localTimeWork(val) {
      this.$store.dispatch('setValue', {
        key: 'timeWork',
        value: val
      })
      this.checkToResetTimer('work')
    },

    localTimeShortBreak(val) {
      this.$store.dispatch('setValue', {
        key: 'timeShortBreak',
        value: val
      })
      this.checkToResetTimer('short-break')
    },

    localTimeLongBreak(val) {
      this.$store.dispatch('setValue', {
        key: 'timeLongBreak',
        value: val
      })
      this.checkToResetTimer('long-break')
    },

    localWorkRounds(val) {
      this.$store.dispatch('setValue', {
        key: 'workRounds',
        value: val
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.Setting-wrapper {
  margin: 10px 0;
  text-align: center;
}

.Setting-title {
  color: var(--color-foreground-darkest);
  font-size: 14px;
  letter-spacing: 0.05em;
  margin-bottom: 8px;
}

.Setting-value {
  background-color: var(--color-background);
  border-radius: 4px;
  display: inline-block;
  font-family: 'RobotoMono', monospace;
  font-size: 12px;
  padding: 2px 6px;
}

.TextButton {
  color: var(--color-foreground-darker);
}
</style>
