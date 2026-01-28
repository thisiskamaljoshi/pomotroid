<template>
  <div>
    <audio ref="longBreak" src="/audio/alert-long-break.mp3" />
    <audio ref="shortBreak" src="/audio/alert-short-break.mp3" />
    <audio ref="work" src="/audio/alert-work.mp3" />
    <audio ref="tick" src="/audio/tick.mp3" />
  </div>
</template>

<script>
export default {
  computed: {
    currentRound() {
      return this.$store.getters.currentRound
    },
    tickSounds() {
      return this.$store.getters.tickSounds
    },
    tickSoundsDuringBreak() {
      return this.$store.getters.tickSoundsDuringBreak
    },
    volume() {
      return this.$store.getters.volume * 0.01
    }
  },

  methods: {
    play(ref) {
      if (!ref) return
      ref.volume = this.volume
      ref.currentTime = 0
      ref.play()
    }
  },

  mounted() {
    const api = window.electronAPI

    api.on('timer-ready-long-break', () =>
      this.play(this.$refs.longBreak)
    )

    api.on('timer-ready-short-break', () =>
      this.play(this.$refs.shortBreak)
    )

    api.on('timer-ready-work', () =>
      this.play(this.$refs.work)
    )

    api.on('timer-tick', () => {
      const isBreak =
        this.currentRound === 'short-break' ||
        this.currentRound === 'long-break'

      if (isBreak && !this.tickSoundsDuringBreak) return
      if (!isBreak && !this.tickSounds) return

      this.play(this.$refs.tick)
    })
  }
}
</script>
