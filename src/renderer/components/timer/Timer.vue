<template>
  <div class="Timer-wrapper">
    <app-audio />
    <app-tray-icon />

    <app-timer-dial
      :current-time="currentTime"
      :minutes="minutes"
      :timerActive="timerActive"
    >
      <p class="Dial-time" v-if="!timerStarted">{{ prettyMinutes }}</p>
      <p class="Dial-time" v-else>{{ prettyTime }}</p>
    </app-timer-dial>

    <section class="Container Button-wrapper">
      <transition name="fade" mode="out-in">
        <div
          class="Button"
          v-if="!timerStarted"
          @click="startTimer"
          key="start"
        >
          <div class="Button-icon-wrapper">
            <svg
              version="1.2"
              baseProfile="tiny"
              id="Layer_1"
              xmlns="http://www.w3.org/2000/svg"
              xmlns:xlink="http://www.w3.org/1999/xlink"
              x="0px"
              y="0px"
              viewBox="0 0 7.6 15"
              xml:space="preserve"
              height="15px"
              class="Icon--start"
            >
              <polygon
                fill="var(--color-foreground)"
                points="0,0 0,15 7.6,7.4 "
              />
            </svg>
          </div>
        </div>
        <div
          class="Button"
          v-else-if="!timerActive"
          @click="resumeTimer"
          key="resume"
        >
          <div class="Button-icon-wrapper">
            <svg
              version="1.2"
              baseProfile="tiny"
              id="Layer_1"
              xmlns="http://www.w3.org/2000/svg"
              xmlns:xlink="http://www.w3.org/1999/xlink"
              x="0px"
              y="0px"
              viewBox="0 0 7.6 15"
              xml:space="preserve"
              height="15px"
            >
              <polygon
                fill="var(--color-foreground)"
                points="0,0 0,15 7.6,7.4 "
              />
            </svg>
          </div>
        </div>

        <div
          class="Button"
          v-else
          @click="pauseTimer"
          key="pause"
        >
          <div class="Button-icon-wrapper">
            <svg
              version="1.2"
              baseProfile="tiny"
              id="Layer_2"
              xmlns="http://www.w3.org/2000/svg"
              xmlns:xlink="http://www.w3.org/1999/xlink"
              x="0px"
              y="0px"
              viewBox="0 0 10.9 18"
              xml:space="preserve"
              height="15px"
              class="Icon--pause"
            >
              <line
                fill="none"
                stroke="var(--color-foreground)"
                stroke-width="3"
                stroke-linecap="round"
                stroke-miterlimit="10"
                x1="1.5"
                y1="1.5"
                x2="1.5"
                y2="16.5"
              />
              <line
                fill="none"
                stroke="var(--color-foreground)"
                stroke-width="3"
                stroke-linecap="round"
                stroke-miterlimit="10"
                x1="9.4"
                y1="1.5"
                x2="9.4"
                y2="16.5"
              />
            </svg>
          </div>
        </div>
      </transition>
    </section>

    <app-timer-footer />
    <app-timer-controller />
  </div>
</template>

<script>
import TimerWorker from '@/utils/timer.worker.js?worker'

import appAudio from '@/components/Audio.vue'
import appTrayIcon from '@/components/TrayIcon.vue'
import appTimerController from '@/components/timer/Timer-controller.vue'
import appTimerDial from '@/components/timer/Timer-dial.vue'
import appTimerFooter from '@/components/timer/Timer-footer.vue'

export default {
  components: {
    appAudio,
    appTrayIcon,
    appTimerController,
    appTimerDial,
    appTimerFooter
  },

  data() {
    return {
      timerWorker: null,
      currentTime: 0,
      minutes: 25,
      timerActive: false,
      timerStarted: false
    }
  },

  computed: {
    currentRound() {
      return this.$store.getters.currentRound
    },

    timeWork() {
      return this.$store.getters.timeWork
    },

    timeShortBreak() {
      return this.$store.getters.timeShortBreak
    },

    timeLongBreak() {
      return this.$store.getters.timeLongBreak
    },

    /* ---------- FIXED COMPUTED ---------- */

    prettyMinutes() {
      return `${this.minutes}:00`
    },

    prettyTime() {
      const { remainingMinutes, remainingSeconds } = this.timeRemaining
      return `${remainingMinutes}:${remainingSeconds}`
    },

    timeRemaining() {
      const elapsed = this.currentTime
      const elapsedMinutes = Math.floor(elapsed / 60)
      const elapsedSeconds = elapsed % 60

      let remainingMinutes = this.minutes - elapsedMinutes
      if (elapsedSeconds > 0) remainingMinutes--

      return {
        remainingMinutes,
        remainingSeconds: this.formatTimeDouble(60 - elapsedSeconds)
      }
    }
  },

  methods: {
    formatTimeDouble(time) {
      if (time === 60) return '00'
      return time < 10 ? `0${time}` : `${time}`
    },

    initTimer() {
      const duration = {
        work: this.timeWork,
        'short-break': this.timeShortBreak,
        'long-break': this.timeLongBreak
      }[this.currentRound]

      this.minutes = duration
      this.timerWorker.postMessage({ event: 'create', min: duration })
    },

    startTimer() {
      this.timerWorker.postMessage({ event: 'start' })
      this.timerActive = true
      this.timerStarted = true
    },

    pauseTimer() {
      this.timerWorker.postMessage({ event: 'pause' })
      this.timerActive = false
    },

    resumeTimer() {
      this.timerWorker.postMessage({ event: 'resume' })
      this.timerActive = true
    },

    resetTimer() {
      this.timerWorker.postMessage({ event: 'reset' })
      this.timerActive = false
      this.timerStarted = false
    },

    handleWorkerMessage({ data }) {
      const api = window.electronAPI
      if (!api) return

      switch (data.event) {
        case 'tick':
          this.currentTime = data.elapsed
          api.send('timer:tick', data)
          break

        case 'start':
          api.send('timer:started')
          break

        case 'pause':
          api.send('timer:paused')
          break

        case 'reset':
          api.send('timer:reset')
          break

        case 'complete':
          api.send('timer:completed', this.currentRound)
          break
      }
    }
  },

  mounted() {
    this.timerWorker = new TimerWorker()
    this.timerWorker.addEventListener('message', this.handleWorkerMessage)

    this.initTimer()

    const api = window.electronAPI
    if (!api) {
      console.warn('[Timer] electronAPI not available')
      return
    }

    api.on('timer-init', ({ auto }) => {
      this.resetTimer()
      this.initTimer()
      if (auto) setTimeout(this.startTimer, 1200)
    })

    api.on('timer-toggle', () => {
      this.timerActive ? this.pauseTimer() : this.startTimer()
    })

    api.on('timer-reset', this.resetTimer)

    api.on('timer-skip', () =>
      api.send('timer:completed', this.currentRound)
    )
  },

  beforeUnmount() {
    this.timerWorker?.terminate()
  }
}
</script>

<style lang="scss" scoped>
.Button {
  border: 2px solid var(--color-background-lightest);
  border-radius: 100%;
  display: flex;
  justify-content: center;
  transition: $transitionDefault;
  width: 50px;
  height: 50px;
  -webkit-app-region: no-drag;
  &:hover {
    background-color: var(--color-background-light);
    & .Icon--pause line {
      stroke: var(--color-accent);
    }
    & .Icon--start polygon {
      fill: var(--color-accent);
    }
  }
}

.Button-wrapper {
  display: flex;
  justify-content: center;
  margin: 20px 0 10px 0;
}

.Button-icon-wrapper {
  align-items: center;
  display: flex;
  height: 100%;
}

.Dial-time {
  font-family: 'RobotoMono', monospace;
  font-size: 46px;
  margin: 0;
  position: absolute;
  top: 32%;
}

.Timer-wrapper {
  display: flex;
  flex-direction: column;
}
</style>
