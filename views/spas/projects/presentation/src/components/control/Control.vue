<template>
  <!-- Presentation Controls -->
  <section class="ex-ctrl">
    <div class="ex-ctrl-drag">
      <svg-icon icon="drag"></svg-icon>
    </div>
    <div class="ex-ctrl-main">
      <a href="#" class="btn btn-outline">
        <svg-icon icon="play"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline btn-small">
        <svg-icon icon="percent"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline">
        <svg-icon icon="angle-left"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline">
        <svg-icon icon="angle-right"></svg-icon>
      </a>
    </div>
    <div class="ex-ctrl-sec">
      <a href="#" class="btn btn-simple">
        Hide <br/>results
      </a>
      <a href="#" class="btn btn-simple">
        Hide <br/>instructions
      </a>
      <a href="#" class="btn btn-simple">
        Remote <br/>control
      </a>
    </div>
    <div class="ex-ctrl-third">
      <a href="#" class="btn btn-simple">
        <svg-icon icon="fullscreen"></svg-icon>
      </a>
      <a href="#" class="btn btn-simple">
        <svg-icon icon="settings"></svg-icon>
      </a>
    </div>
  </section>
</template>

<script>
import SvgIcon from './../svg-icon/Svg-icon.vue'

export default {
  name: 'control',
  components: {
    'svg-icon': SvgIcon,
  },
}
</script>

<style scoped lang="scss">
.ex-ctrl {
  position: fixed;
  left: 50px;
  bottom: 50px;
  background-color: rgba($main, .9);
  border-radius: $wrapper-padding;
  display: flex;
  padding: 6px 12px;
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
}
.ex-ctrl-drag {
  display: flex;
  align-items: center;
  padding-right: 6px;
}
.ex-ctrl-main {
  display: flex;
  .btn {
    + .btn {
      margin-left: 2px;
    }
  }
}
.ex-ctrl-sec {
  display: flex;
}
.ex-ctrl-third {
  display: flex;
}
.btn-outline {
  padding: 10px 18px;
  border-radius: $wrapper-padding;
  min-width: 64px;
  box-shadow: inset 0 0 0 1px rgba($color-white, .1);
  &:hover {
    background-color: rgba($color-white, .1);
    color: $color-white;
  }
}
.btn-small {
  min-width: inherit;
}
.btn-simple {
  padding: 6px 18px;
  border-radius: $wrapper-padding;
  text-align: center;
  color: rgba($color-white, .8);
  line-height: 1.2em;
  font-size: .82rem;
  text-decoration: none;
  &:hover {
    background-color: rgba($color-white, .1);
    color: $color-white;
  }
}
</style>
