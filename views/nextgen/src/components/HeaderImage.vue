<template>
  <section>
    <img :src="headerImage" alt="header image" />
  </section>
</template>

<script>
export default {
  name: 'HeaderImage',
  props: {
  },
  computed: {
    headerImage () {
      return this.$store.state.headerImage
    }
  }
}
</script>

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  margin: 16px auto 0;
}
</style>
