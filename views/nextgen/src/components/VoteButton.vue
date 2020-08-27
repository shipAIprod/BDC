<template>
  <section>
    <div class="swpoll-multivote">
      <button id="btn-multivote" v-on:click="submit($event)">Vote</button>
    </div>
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
  },
  methods: {
    vote(event) {
      event.preventDefault();


    }
  }
}
</script>

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  margin: 0 auto;
}

button {
  line-height: 1em;
  padding: 16px 20px;
  text-align: center;
  border: none;
  border-radius: var(--button-radius);
  font-family: var(--font-body);
  font-size: 1rem;
  font-weight: 700;
}
</style>
