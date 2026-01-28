<template>
  <div class="Container">
    <p class="Drawer-heading">About</p>

    <section>
      <svg
        width="72"
        height="72"
        viewBox="0 0 256 256"
      >
        <circle
          fill="var(--color-background)"
          cx="128"
          cy="128"
          r="126.81"
        />
        <circle
          fill="none"
          stroke="var(--color-focus-round)"
          stroke-width="40"
          stroke-linecap="round"
          cx="128"
          cy="128"
          r="73.31"
        />
      </svg>

      <h2>Pomotroid</h2>

      <p class="label">
        Version: {{ version }}
        <span class="link" @click="openUrl(releaseUrl)">
          (release notes)
        </span>
      </p>

      <p
        class="label link"
        @click="openUrl('https://github.com/splode/pomotroid')"
      >
        License and Documentation
      </p>
    </section>
  </div>
</template>

<script>
import pkg from '../../../../package.json'

export default {
  name: 'DrawerAbout',

  data() {
    return {
      version: pkg.version,
      license: pkg.license
    }
  },

  computed: {
    releaseUrl() {
      return `https://github.com/Splode/pomotroid/releases/tag/v${this.version}`
    }
  },

  methods: {
    openUrl(url) {
      window.electronAPI.openExternal(url)
    }
  }
}
</script>

<style lang="scss" scoped>

h2 {
  color: var(--color-short-round);
  font-weight: 400;
  letter-spacing: 0.05em;
  margin: 0.5em 0;
}

section {
  align-items: center;
  display: flex;
  flex-direction: column;
  padding-top: 2em;
}

.label {
  font-size: 14px;
  letter-spacing: 0.05em;
  line-height: 2;

  &.link,
  & .link {
    cursor: pointer;
    transition: $transitionDefault;

    &:hover {
      color: var(--color-accent);
    }
  }
}
</style>