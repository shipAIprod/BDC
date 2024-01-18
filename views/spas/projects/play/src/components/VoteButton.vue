<template>
  <section :class="{
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    fontLoaded
  }">
    <button
      :style="{ fontFamily: fontFamilyCSS }"
      :class="{ multivote: showMultiVote }"
      id="btn-multivote"
      v-on:click="submit($event)"
      :disabled="!isVoteable || votingComplete || !votingEnabled || (pollType === 'poll' && !selectedOptions.length)"
    >
      {{submitButtonText}}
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
    ...mapState('poll', [
      'votingEnabled',
      'votingComplete',
      'cornerStyle',
      'fontLoaded'
    ]),
    ...mapGetters('poll', [
      'selectedOptions',
      'fontFamilyCSS',
      'isVoteable',
      'submitButtonText',
      'pollType',
      'showMultiVote',
      'captchaEnabled',
      'pollId',
      'getFeedback',
      'accountName'
    ]),
    ...mapGetters({
      isTimerEnded: 'poll/isTimerEnded',
      nextLink: 'poll/nextLink'
    }),
    ...mapGetters('pollGroup', [
      'hasNextPoll',
      'pollGroupModeActive',
      'isNextPollLoading'
    ]),
    votingComplete() {
      return this.$store.state.poll.votingComplete
    },
    WEBCanSkip() {
      return this.$store.state.poll.WEBCanSkip
    }
  },
  methods: {
    ...mapActions('poll', [
      'vote',
      'submitFeedback'
    ]),
    ...mapActions('voter', [
      'registerVote'
    ]),
    ...mapActions('pollGroup', [
      'nextPoll'
    ]),
    ...mapActions('voter', [
      'switchView'
    ]),
    async _submit(event) {
      event.preventDefault();
      let recaptchaToken = null;

      if (this.captchaEnabled) {
        await this.$recaptchaLoaded();
        recaptchaToken = await this.$recaptcha('vote');
      }
      
      if (this.pollType === 'poll') {
        await this.vote({
          recaptchaToken,
          registerVote: this.registerVote
        });
      } else {
        await this.submitFeedback(recaptchaToken);
        await this.registerVote({
          recaptchaToken,
          accountName: this.accountName,
          answer: this.getFeedback,
          pollId: this.pollId
        });
      }
      if(this.pollGroupModeActive && (this.votingComplete || this.WEBCanSkip || this.isTimerEnded)){
        this.hasNextPoll ? this.nextPoll() : this.switchView('congratulations');
      }
    }
  },
  created() {
    this.submit = debounce(this._submit, 1000);
  },
  mounted() {
    if(this.pollGroupModeActive && (this.votingComplete || this.WEBCanSkip || this.isTimerEnded)){
      this.$store.commit('setSubmitButtonText', 'Next');
    }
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

.isHorizontal .multivote {
  width: 20%;
  margin: 0 auto;
  min-width: 100px;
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
