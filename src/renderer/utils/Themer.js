/**
 * Themer provides custom application styling.
 * Renderer-safe (no fs / path)
 */
class Themer {
  constructor() {
    this.themes = []
  }

  async load() {
    const files = await window.themeAPI.listThemes()

    for (const file of files) {
      const raw = await window.themeAPI.readTheme(file)
      const theme = JSON.parse(raw)
      this.themes.push(theme)
    }
  }

  apply(themeName) {
    const theme = this.getTheme(themeName)
    if (!theme) return

    for (const key in theme.colors) {
      document.documentElement.style.setProperty(
        key,
        theme.colors[key]
      )
    }
  }

  getTheme(themeName) {
    return this.themes.find(t => t.name === themeName)
  }

  getThemeName(theme) {
    return theme.name
  }

  getThemeValue(theme, value) {
    return theme.colors[value]
  }
}

const themer = new Themer()
export default themer
