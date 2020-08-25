<template>
  <section>
    <h2>{{ question }}</h2>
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

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  margin: 16px auto 0;
}

h2 {
  margin: 0;
  font-size: var(--question-fontsize);
  color: var(--question-color);
  transition: all 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  opacity: 0;
  transform: scale(.8);
  // span {
  //     display: inline;
  //     position: relative;
  //     top: -4px;
  //     transition: .25s ease-out;
  // }
}

.start {
  h2 {
    transform: translateY(0) scale(1);
    transition-delay: .4s;
    opacity: 1;
  }
}
</style>
