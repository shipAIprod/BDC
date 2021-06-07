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
      }
    },
    mounted() {
        if (this.$el.firstElementChild.nodeName === 'svg') {
            const svgElement = this.$el.firstElementChild;
            if (this.hasFill) {
                // recursively remove all fill attribute of element and its nested children
                recursivelyRemoveFill(svgElement);
            }
            svgElement.classList && svgElement.classList.add('svg-class');
        }
    }
}
</script>

<template>
    <div v-html="require(`!html-loader!../../assets/svg/${icon}.svg`)" class="svg-container" :class="[colorClass]"></div>
</template>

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
