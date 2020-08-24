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

<style scoped>

</style>
