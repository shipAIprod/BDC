<template>
    <div
      v-html="require(`!html-loader!../../assets/svg/${icon}.svg`)"
      class="svg-container"
      :class="[colorClass]"
    ></div>
</template>
<script>
function recursivelyRemoveFill(el) {
    if (!el) {
        return;
    }
    el.removeAttribute('fill');
    [].forEach.call(el.children, child => {
        recursivelyRemoveFill(child);
    });
}
export default {
    name: 'svg-icon',
    props: {
      icon: {
        type: String,
        default: null
      },
      hasFill: {
        type: Boolean,
        default: false
      },
      colorClass: {
        type: String,
        default: ''
      },
      color: {
        type: String,
        default: ''
      }
    },
    data() {
      return {
        svgElement: null
      };
    },
    watch: {
      color() {
        this.svgElement && this.recursivelyFillColor(this.svgElement);
      }
    },
    methods: {
      recursivelyFillColor(el) {
        if (!el) return;

        el.setAttribute('fill', this.color);
        [].forEach.call(el.children, child => {
          this.recursivelyFillColor(child);
        });
      }
    },
    mounted() {
        if (this.$el.firstElementChild.nodeName === 'svg') {
            this.svgElement = this.$el.firstElementChild;
            if (this.hasFill) {
                // recursively remove all fill attribute of element and its nested children
                recursivelyRemoveFill(this.svgElement);
            }
            this.svgElement.classList && this.svgElement.classList.add('svg-class');
            
            if (this.color) {
              this.recursivelyFillColor(this.svgElement);
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.svg-container {
    display: inline-flex;
    svg {
      height: 100%;
      width: auto;
    }

  &::v-deep {
    &.disabled svg {
      fill: #ffffff1a;
    }
    &.white svg {
      fill: #ffffff;
    }
  }
}
.svg-container.disabled svg {
  fill: #ffffff1a;
}
</style>
