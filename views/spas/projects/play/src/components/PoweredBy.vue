<template>
  <section class="swpoll-footer">
    <div class="swpoll-powered">
      <p :style="{ color: textColor }">Powered by</p>
      <a href="https://digitaljoy.media" target="_blank">
        <img alt="Digital Joy" :src="logoSrc" />
      </a>
    </div>
  </section>
</template>

<script>
import darkThemeLogo from './../assets/digitaljoy-dark-theme.svg'
import lightThemeLogo from './../assets/digitaljoy.svg'

export default {
  name: 'PoweredBy',
  props: {
  },
  data: () => ({
    isDarkBackground: false
  }),
  computed: {
    logoSrc () {
      return this.isDarkBackground ? darkThemeLogo : lightThemeLogo
    },
    textColor () {
      return this.isDarkBackground ? '#FFFFFF' : '#000000'
    }
  },
  mounted () {
    const backgroundColor = this.getBackgroundColor()
    this.isDarkBackground = this.isDarkColor(backgroundColor)
  },
  methods: {
    getBackgroundColor () {
      const content = this.$el.closest('.swpoll-content')
      if (content) {
        const swbg = content.querySelector('.swbg')
        if (swbg) {
          const color = window.getComputedStyle(swbg).backgroundColor
          if (color && color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') {
            return color
          }
        }
      }
      let element = this.$el
      while (element) {
        const color = window.getComputedStyle(element).backgroundColor
        if (color && color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') {
          return color
        }
        element = element.parentElement
      }
      return 'rgb(255, 255, 255)'
    },
    /**
     * Parse rgb()/rgba() as returned by getComputedStyle (not hex — browsers normalize to rgb).
     * Handles alpha and % channels; avoids /\d+/g on decimals (e.g. 0.65 → wrong RGB).
     */
    parseRgbColor (color) {
      if (!color || typeof color !== 'string') return null
      const m = color.trim().match(/^rgba?\(\s*([^)]+)\s*\)$/i)
      if (!m) return null
      const parts = m[1].split(',').map((p) => p.trim())
      if (parts.length < 3) return null
      const toCh = (p) => {
        if (p.endsWith('%')) {
          return Math.round((parseFloat(p) / 100) * 255)
        }
        return parseFloat(p)
      }
      const r = toCh(parts[0])
      const g = toCh(parts[1])
      const b = toCh(parts[2])
      const a = parts.length >= 4 ? parseFloat(parts[3]) : 1
      if (![r, g, b].every((n) => Number.isFinite(n))) return null
      return {
        r: Math.max(0, Math.min(255, r)),
        g: Math.max(0, Math.min(255, g)),
        b: Math.max(0, Math.min(255, b)),
        a: Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 1
      }
    },
    isDarkColor (color) {
      const parsed = this.parseRgbColor(color)
      if (!parsed) return false
      if (parsed.a < 0.08) return false
      const { r, g, b } = parsed
      const luminance = (0.299 * r) + (0.587 * g) + (0.114 * b)
      return luminance < 160
    }
  }
}
</script>

<style scoped lang="scss">
.swpoll-footer {
  flex: 0 0 auto;
  margin: 16px auto;
  font-family: Arial, Helvetica, sans-serif;
}
.swpoll-powered {
  padding: 8px 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0.8;

  p {
    font-weight: 400;
    margin: 0;
    line-height: 1.3em;
    font-size: 10px;

    & + a img {
      width: 75px;
      margin-left: 8px;
    }
  }

  a {
    display: inline-block;
    line-height: 0.5em;
  }

  img {
    width: 34px;
    height: auto;
    display: inline-block;
  }
}

.isHorizontal {
  .swpoll-footer {
    padding-top: 0;
    margin: 0 auto;
  }
}

.style-bbl,
.style-veev {

  section {
    display: none;
  }
}

.style-wes {

  section {
    display: none;
  }
}

</style>
