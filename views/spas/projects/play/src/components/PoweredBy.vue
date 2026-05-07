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
      return this.isDarkBackground ? lightThemeLogo : darkThemeLogo
    },
    textColor () {
      return this.isDarkBackground ? '#FFFFFF' : '#1F2937'
    }
  },
  mounted () {
    const backgroundColor = this.getBackgroundColor()
    this.isDarkBackground = this.isDarkColor(backgroundColor)
  },
  methods: {
    getBackgroundColor () {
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
    isDarkColor (color) {
      const rgb = (color || '').match(/\d+/g)
      if (!rgb || rgb.length < 3) return false

      const [r, g, b] = rgb.map(Number)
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
