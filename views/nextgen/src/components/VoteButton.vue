<template>
  <section :class="{ 
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square'
  }">
    <button id="btn-multivote" v-on:click="submit($event)" :disabled="votingComplete || !votingEnabled || !someSelected">Vote</button>
  </section>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';

export default {
  name: 'VoteButton',
  props: {
  },
  computed: {
    ...mapState(['votingEnabled', 'votingComplete', 'cornerStyle']),
    ...mapGetters(['someSelected'])
  },
  methods: {
    ...mapActions(['completeVoting']),
    submit(event) {
      event.preventDefault();

      this.completeVoting();
    }
  }
}
</script>

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  width: 100%;
  margin: 0 !important;
}

button {
  font-size: var(--answer-fontsize);
  line-height: 1em;
  padding: 16px 20px 14px;
  text-align: center;
  border: none;
  border-radius: var(--button-radius);
  font-family: var(--font-body);
  display: block;
  width: 100%;
  background-color: var(--button-bg);
  color: var(--button-color);
  -webkit-transition: .25s ease-out;
  transition: .25s ease-out;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.style-square {

  button {
    border-radius: 4px;
  }
}
</style>
