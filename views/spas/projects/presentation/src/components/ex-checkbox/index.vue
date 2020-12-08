
<template>
  <div class="custom-control custom-checkbox">
    <input type="checkbox" class="custom-control-input" :id="this.id" :checked="this.isChecked" />
    <label class="custom-control-label" :for="this.id">Sort by number of votes</label>
  </div>
</template>

<script>
export default {
  name: 'ex-checkbox',
  props: {
      id: {
          type: String,
          required: true
      },
      isChecked: {
          type: Boolean,
          default: false
      }
  }
};
</script>

<style scoped lang="scss">
.custom-control {
  position: relative;
  z-index: 1;
  display: block;
  padding-left: 30px;
}
.custom-control-input {
  position: absolute;
  left: 0;
  z-index: -1;
  opacity: 0;

  &:checked {
    & ~ .custom-control-label {
        &::before {
            background-color: $color-green;
            box-shadow: none;
        }
        &::after {
            opacity: 1;
            transform: scale(1);
            transition-delay: .1s;
        }
    }
  }
}
.custom-control-label {
    position: relative;
    margin-bottom: 0;
    color: $main;
    vertical-align: top;
    &::before {
        content: "";
        position: absolute;
        top: 2px;
        left: -30px;
        display: block;
        width: 18px;
        height: 18px;
        pointer-events: none;
        background-color: transparent;
        box-shadow: inset 0 0 0 1px $color-g3;
        border-radius: 4px;
        transition: .2s background-color, .25s box-shadow;
    }
    &::after {
        content: "";
        position: absolute;
        top: 2px;
        left: -30px;
        display: block;
        width: 18px;
        height: 18px;
        background-image: url("data:image/svg+xml,%3Csvg width='10px' height='8px' viewBox='0 0 10 8' version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Cpolyline id='Path-13-Copy' stroke='%23FFFFFF' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round' points='1 3.26244677 4.11701984 6.5 9 1.5' fill='transparent'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: 4px 5px;
        transition: .2s opacity, .25s ease-out transform;
        transform: scale(0.2);
        opacity: 0;
    }
    &:hover {
        &::before {
            box-shadow: inset 0 0 0 2px $color-g3;
        }
    }
}
</style>


