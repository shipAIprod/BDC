<template>
  <div class="colors">
    <div class="colors-all">
      <button v-if="multiColor" class="colors-btn"
              :class="{ active: 'multiColor' === savedColor }"
              @click="updateColor({ cssColor: 'multiColor' })"
      >
        <svg-icon icon="multicolor" class="multi-color"></svg-icon>
      </button>
      <template v-for="(colorItem, index) in colorsData">
        <button
          :key="index"
          :style="{ backgroundColor: colorItem.color }"
          :class="{
            active: colorItem.color === savedColor,
            outlined: colorItem.color === '#FFFFFF',
            disabled: isColorPickerDisabled
          }"
          :title="isColorPickerDisabled ? 'Background image in use' : ''"
          class="colors-btn"
          @click="updateColor({ cssColor: colorItem.color })"
          :disabled="isColorPickerDisabled"
        >
        </button>
      </template>
    </div>
    <div class="colors-custom"
         :class="position === 'top' ? 'placement-top' : 'placement-bottom'">
      <button
        class="colors-btn-custom"
        :class="{ disabled: isColorPickerDisabled }"
        :title="isColorPickerDisabled ? 'Background image in use' : ''"
        @click="showPicker"
        :disabled="isColorPickerDisabled"
      >
        <span :style="{backgroundColor: customSelectorColor}"></span>
        <p>Custom</p>
      </button>
      <ColorPicker
        v-if="isColorPickerVisible"
        :color="customSelectorColor === 'multiColor' ? defaultForMultiColor : customSelectorColor"
        :visible-formats="['hex', 'rgb']"
        default-format="hex"
        @color-change="updateColor"
        v-on-clickaway="away">
      </ColorPicker>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';
import { ColorPicker } from 'vue-accessible-color-picker';
import SvgIcon from '../svg-icon/';
import { mixin as clickaway } from 'vue-clickaway';

export default {
  mixins: [ clickaway ],
  name: 'color-picker',
  components: {
    ColorPicker,
    SvgIcon
  },
  data() {
    return {
      isColorPickerVisible: false,
      defaultCustomSelectorColor: '#9B5AE5',
      customSelectorColor: '#000',
      defaultForMultiColor: '#e7231b'
    }
  },
  computed: {
    ...mapGetters([
      'barColor',
      'backgroundColor',
      'fontColor'
    ]),
    ...mapGetters('poll', [
      'presentationBackground',
    ]),
    savedColor() {
      return this[this.colorId];
    },
    hasImageBackground() {
      return !!this.presentationBackground;
    },
    isColorPickerDisabled() {
      return this.colorId === 'backgroundColor' && this.hasImageBackground;
    }
  },
  props: {
    colorId: {
      type: String,
      required: true
    },
    colorsData: {
      type: Array,
      required: true
    },
    position: {
      type: String,
      required: false
    },
    multiColor: {
      type: Boolean,
      required: false
    }
  },
  methods: {
    ...mapActions([
      'setPageSetting'
    ]),
    updateColorPickerWording() {
      const hueInput = document.querySelector('.vacp-range-input-label-text--hue');
      const alphaInput = document.querySelector('.vacp-range-input-label-text--alpha');
      hueInput.textContent = 'Color';
      alphaInput.textContent = 'Opacity';
    },
    showPicker() {
      this.isColorPickerVisible = !this.isColorPickerVisible;
      if (this.isColorPickerVisible) {
        this.$nextTick(() => {
          this.updateColorPickerWording();
        });
      }
    },
    updateColor(ev) {
      this.customSelectorColor = (ev.colors || {}).hex || ev.cssColor;
      this.setPageSetting({
        key: this.colorId,
        value: this.customSelectorColor
      });
    },
    away() {
      this.isColorPickerVisible = false;
    }
  },
  mounted() {
    this.customSelectorColor = this.savedColor || this.defaultCustomSelectorColor;
  }
};
</script>

<style scoped lang="scss">
.colors {
  display: flex;
}
.colors-all {
  flex: 1 1 auto;
  padding-right: 20px;
}
.colors-custom {
  position: relative;
  .vacp-color-picker {
    position: absolute;
    min-width: 240px;
    right: 0;
    z-index: 5;
    box-shadow: 0 5px 30px 0 rgba(71, 71, 71, 0.25);
    border-radius: $element-roundness;
    ::v-deep .vacp-copy-button {
      font-size: 0.57rem;
    }
  }
}
.placement-top {
  .vacp-color-picker {
    bottom: 40px;
  }
  .vacp-color-picker {
    bottom: 40px;
  }
}
.colors-btn {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background-color: $color-g2;
  display: inline-block;
  transition: box-shadow .25s ease-out;
  border: 3px solid $color-white;
  position: relative;
  &::before {
    content: "";
    display: inline-block;
    width: 100%;
    height: 100%;
    border: 1px solid transparent;
    position: absolute;
    left: 0;
    top: 0;
    border-radius: 50%;
    transform: scale(1.1);
  }
  &+.colors-btn {
    margin-left: 4px;
  }
  &:hover {
    box-shadow: 0 3px 8px rgba(55,55,55,.2);
  }
  &:focus {
    outline: none;
  }
  &.active {
    box-shadow: 0 0 0 1px $color-white, 0 0 0 2px $color-g2, 0 3px 8px rgba(55,55,55,.2);
  }
  &.outlined {
    &::before {
      border-color: $color-g2;
    }
  }
}
.colors-btn-custom {
  display: inline-flex;
  align-content: center;
  font-size: .8rem;
  color: $color-g3;
  background-color: $color-white;
  border: 1px solid $color-g2;
  border-radius: $element-roundness;
  padding: 5px;
  padding-right: 8px;
  margin-top: -4px;
  line-height: 1em;
  transition: .2s color, .25s ease-out border-color;
  span {
    width: 22px;
    height: 22px;
    display: inline-block;
    border-radius: 50%;
    margin-right: 8px;
    border: 1px solid $color-g2;
  }
  p {
    margin: 0;
    position: relative;
    top: 1px;
  }
  &:hover {
    border-color: $color-g4;
    color: $color-g5;
  }
}
.multi-color.svg-container {
  width: 20px;
  position: absolute;
  top: 0;
  left: 0;
}
.darktheme {
  .vacp-color-picker {
    color: #000000;
  }
}
.disabled {
  cursor: not-allowed;
}
::v-deep .vacp-color-inputs {
  display: none;
}
</style>


