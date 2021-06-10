<template>
  <DefaultLayout/>
</template>

<script>
import DefaultLayout from './layouts/Default'

export default {
  name: 'App',
  components: {
    DefaultLayout
  }
}
</script>

<style lang="scss">
#app {
  font-family: $font;
  color: $main;
}
</style>
