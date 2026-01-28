<template>
  <div class="Dial-wrapper">
    <slot></slot>
    <p class="Dial-label">{{ currentRoundDisplay }}</p>

    <svg
      viewBox="0 0 230 230"
      width="220"
      height="220"
      class="Dial-fill"
      :class="dialClass"
      ref="dialSvg"
    >
      <path
        fill="none"
        stroke-width="10"
        stroke-linecap="round"
        d="M115,5c60.8,0,110,49.2,110,110s-49.2,110-110,110S5,175.8,5,115S54.2,5,115,5"
      />
    </svg>

    <svg
      viewBox="0 0 230 230"
      width="220"
      height="220"
      class="Dial-bg"
    >
      <path
        fill="none"
        stroke-width="2"
        stroke-linecap="round"
        d="M115,5c60.8,0,110,49.2,110,110s-49.2,110-110,110S5,175.8,5,115S54.2,5,115,5"
      />
    </svg>
  </div>
</template>

<script>
import anime from 'animejs'

export default {
  name: 'AppTimerDial',

  props: {
    currentTime: {
      type: Number,
      required: true
    },
    minutes: {
      type: Number,
      required: true
    },
    timerActive: {
      type: Boolean,
      required: true
    }
  },

  data() {
    return {
      dial: null
    }
  },

  computed: {
    currentRound() {
      return this.$store.getters.currentRound
    },

    timeWork() {
      return this.$store.getters.timeWork * 60 * 1000
    },

    timeShortBreak() {
      return this.$store.getters.timeShortBreak * 60 * 1000
    },

    timeLongBreak() {
      return this.$store.getters.timeLongBreak * 60 * 1000
    },

    currentRoundDisplay() {
      return {
        work: 'Focus',
        'short-break': 'Short Break',
        'long-break': 'Long Break'
      }[this.currentRound]
    },

    dialClass() {
      return {
        work: 'Dial-fill--work',
        'short-break': 'Dial-fill--shortBreak',
        'long-break': 'Dial-fill--longBreak'
      }[this.currentRound]
    }
  },

  methods: {
    dialAnimation(duration) {
      const path = this.$refs.dialSvg?.querySelector('path')
      if (!path) return

      // Destroy previous animation
      if (this.dial) {
        this.dial.pause()
        this.dial = null
      }

      this.dial = anime({
        targets: path,
        strokeDashoffset: [anime.setDashoffset, 0],
        duration,
        easing: 'linear', // ✅ REQUIRED (old anime compatibility)
        direction: 'reverse',
        autoplay: false
      })

      // Start fully filled
      this.dial.seek(this.dial.duration)
    },

    handleFocus() {
      if (!this.timerActive || !this.dial) return

      const position =
        this.dial.duration - this.currentTime * 1000

      this.dial.pause()
      this.dial.seek(Math.max(0, position))
      this.dial.play()
    }
  },

  mounted() {
    const api = window.electronAPI

    if (api) {
      api.on('win-restore', this.handleFocus)
      api.on('win-show', this.handleFocus)

      api.on('timer-started', () => this.dial?.play())
      api.on('timer-paused', () => this.dial?.pause())

      api.on('timer-reset', () => {
        this.dial?.pause()
        this.dial?.seek(this.dial.duration)
      })

      api.on('timer-init', () => {
        const duration =
          this.currentRound === 'work'
            ? this.timeWork
            : this.currentRound === 'short-break'
            ? this.timeShortBreak
            : this.timeLongBreak

        this.dialAnimation(duration)
      })
    }

    // Initial animation
    this.dialAnimation(this.timeWork)
  },

  beforeUnmount() {
    this.dial?.pause()
    this.dial = null
  }
}
</script>

<style lang="scss" scoped>
.Dial-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 35px;
  position: relative;
}

.Dial-label {
  letter-spacing: 0.1em;
  position: absolute;
  top: 66%;
  text-transform: uppercase;
}

.Dial-bg {
  stroke: var(--color-background-lightest);
}

.Dial-fill {
  position: absolute;
  transform-origin: center;
  -webkit-app-region: no-drag;
}

.Dial-fill--work {
  stroke: var(--color-focus-round);
}

.Dial-fill--shortBreak {
  stroke: var(--color-short-round);
}

.Dial-fill--longBreak {
  stroke: var(--color-long-round);
}
</style>
