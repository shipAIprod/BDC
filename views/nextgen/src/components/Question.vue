<template>
  <section>
    {{ question }}
  </section>
</template>

<script>
export default {
  name: 'Question',
  props: {
  },
  computed: {
    question () {
      return this.$store.state.question
    }
  }
}
</script>

<style scoped>

</style>
