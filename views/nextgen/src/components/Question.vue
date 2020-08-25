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
section {
  flex: 0 0 auto;
  margin: 16px auto 0;
}
</style>
