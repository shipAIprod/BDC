<template>
  <div class="switch">
    <template v-for="(switchBtn, index) in buttonsData">
      <button
        :key="index"
        class="switch-btn"
        v-bind:class="{ active: switchBtn.type === vizualizationType }"
        @click="onChangeVizualizationType(switchBtn.type)"
      >
        <svg-icon :icon="switchBtn.icon"></svg-icon>
        <p>{{ switchBtn.label }}</p>
      </button>
    </template>
  </div>
</template>

<script>
import { mapGetters, mapMutations, mapActions } from 'vuex';
import SvgIcon from '../svg-icon';

export default {
  name: 'vizualization-type-buttons',
  components: {
    SvgIcon
  },
  props: {
    buttonsData: {
      type: Array
    }
  },
  computed: {
    ...mapGetters(['vizualizationType']),
  },
  methods: {
    ...mapMutations(['setVizualizationType']),
    ...mapActions(['setPageSetting']),
    onChangeVizualizationType(type) {
      this.setVizualizationType(type);
      this.setPageSetting({
        key: 'chartType',
        value: type
      });
    }
  }
};
</script>

<style scoped lang="scss">
@import '../../assets/scss/variables';
@import '../../assets/scss/mixins';

.switch {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
  grid-gap: 8px;
}
.switch-btn {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 16px;
  border: 1px solid $color-g3;
  border-radius: 4px;
  background-color: $color-white;
  color: $color-g3;
  transition: 0.2s color, 0.25s border-color, 0.25s ease-out box-shadow;
  &:hover {
    color: $color-g5;
    border-color: $color-g5;
    .svg-container {
      opacity: 0.5;
    }
  }
  &.active {
    border-color: $color-green;
    box-shadow: 0 3px 8px 0 rgba(168, 168, 168, 0.17),
      inset 0 0 0 1px $color-green;
    .svg-container {
      opacity: 1;
    }
  }
  p {
    font-size: 12px;
    margin: 0;
    margin-top: 8px;
    display: inline-block;
    overflow: hidden;
    max-width: 100%;
    text-overflow: ellipsis;
    line-height: 1.1em;
  }
  .svg-container {
    transition: 0.25s ease-out;
    opacity: 0.35;
    fill: red;
  }
}
</style>
