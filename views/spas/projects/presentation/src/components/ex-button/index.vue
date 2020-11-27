<template>
    <button 
        class="btn"
        :class="'btn-' + this.btntype">
        <slot></slot>
    </button>
</template>

<script>


export default {
  name: 'ex-button',
  props: {
    btntype: {
      type: String,
      default: 'primary'
    },
  },
}
</script>

<style scoped lang="scss">
    @import '../../assets/scss/variables';
    @import '../../assets/scss/mixins';

    .btn {
        display: inline-block;
        padding: 12px 24px;
        border-radius: $element-roundness;
        text-align: center;
        border: 0;
        transition: color .2s, background-color .2s, box-shadow .2s;
        cursor: pointer;
    }
    .btn-primary {
        background-color: $color-btn-primary;
        color: $color-white;
        font-weight: 500;
        &:hover {
            background-color: lighten($color-btn-primary, 7%);
            color: $color-white;
        }
    }
    .btn-secondary {
        background-color: transparent;
        box-shadow: inset 0 0 0 1px $color-g3;
        color: $color-g3;
        &:hover {
            box-shadow: inset 0 0 0 2px $color-g5;
            color: $color-g5;
        }
    }
    
</style>
