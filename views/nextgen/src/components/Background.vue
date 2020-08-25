<template>
  <section>
    <div class="swbg"></div>
    <div v-if="showAnimatedBackground" class=""></div>
  </section>
</template>

<script>
export default {
  name: 'Background',
  props: {
  },
  computed: {
    showAnimatedBackground () {
      return this.$store.state.showAnimatedBackground
    }
  }
}
</script>

<style scoped lang="scss">
</style>
