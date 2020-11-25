<template>
  <section :class="{ 
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    fontLoaded
  }">
    <button type="button" :style="{ fontFamily: fontFamilyCSS }" id="btn-multivote" @click="submit($event)" :disabled="!isVoteable || votingComplete || !votingEnabled || !someSelected">
      {{buttonText}}
    </button>
  </section>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';

export default {
  name: 'VoteButton',
  props: {
  },
  computed: {
    ...mapState(['votingEnabled', 'votingComplete', 'cornerStyle', 'fontLoaded']),
    ...mapGetters(['someSelected', 'fontFamilyCSS', 'isVoteable', 'buttonText'])
  },
  methods: {
    ...mapActions(['completeVoting', 'submitFeedback']),
    submit(event) {
      event.preventDefault();
      this.submitFeedback()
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
  display: block;
  width: 100%;
  background-color: var(--button-bg);
  color: var(--button-color);
  cursor: pointer;
  opacity: 0;

  &:disabled {
    cursor: not-allowed;
  }
}

.style-square {

  button {
    border-radius: 4px;
  }
}

.fontLoaded {

  button {
    opacity: 1;

    &:disabled {
      opacity: 0.5;
    }
  }
}
</style>
