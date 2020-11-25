<template>
  <section :class="{ 
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    fontLoaded
  }">
    <button type="button"
            :style="{ fontFamily: fontFamilyCSS }"
            id="btn-multivote"
            @click="submit($event)"
            :disabled="!isVoteable || votingComplete || !votingEnabled || !selectedOptions.length">
      {{buttonText}}
    </button>
  </section>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
import debounce from 'lodash/debounce';

export default {
  name: 'VoteButton',
  data() {
    return {
      submit: () => {}
    };
  },
  props: {
  },
  computed: {
    ...mapState(['votingEnabled', 'votingComplete', 'cornerStyle', 'fontLoaded']),
    ...mapGetters(['selectedOptions', 'fontFamilyCSS', 'isVoteable', 'buttonText'])
  },
  methods: {
    ...mapActions([
        'vote',
        'submitFeedback'
    ]),
    async _submit(event) {
      event.preventDefault();
      this.submitFeedback()
      // const recaptchaToken = await this.$recaptcha('vote');
      await this.vote({
        recaptchaToken: null
      });
    }
  },
  created() {
    this.submit = debounce(this._submit, 1000);
  }
}
</script>

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  width: 100%;
  margin: 0 !important;
  position: relative;
  z-index: 1;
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
  outline: none;
  opacity: 0;
  margin-bottom: var(--answer-bottommargin);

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
