// src/renderer/utils/TimerCore.js
export default class Timer extends EventTarget {
  constructor(min) {
    super()
    this.totalSeconds = min * 60
    this.elapsed = 0
    this.interval = null
  }

  start() {
    if (this.interval) return

    this.dispatchEvent(
      new CustomEvent('start', {
        detail: {
          time: this.elapsed,
          totalSeconds: this.totalSeconds
        }
      })
    )

    this.interval = setInterval(() => {
      this.elapsed++

      this.dispatchEvent(
        new CustomEvent('tick', {
          detail: {
            time: this.elapsed,
            totalSeconds: this.totalSeconds
          }
        })
      )

      if (this.elapsed >= this.totalSeconds) {
        this.complete()
      }
    }, 1000)
  }

  pause() {
    clearInterval(this.interval)
    this.interval = null
    this.dispatchEvent(new Event('pause'))
  }

  resume() {
    this.start()
  }

  reset() {
    clearInterval(this.interval)
    this.interval = null
    this.elapsed = 0
    this.dispatchEvent(new Event('reset'))
  }

  complete() {
    clearInterval(this.interval)
    this.interval = null
    this.dispatchEvent(new Event('complete'))
  }
}
