<template>
  <section :class="{
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    fontLoaded
  }">
    <button :style="{ fontFamily: fontFamilyCSS }" 
      @click="followNextLink"
      :disabled="isVoting && !this.hasNextPoll"
      v-if="pollType !== 'qa' || votingComplete || WEBCanSkip || isTimerEnded"
    >
      <span v-if="isVoting && !this.hasNextPoll" class="icon">  
        <fa-icon
          :icon="'spinner'"
          size="1x"
          :spin="true"
        />
      </span>
      <span v-else>{{buttonTitle}}</span>
    </button>
  </section>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';

export default {
  name: 'NextButton',
  props: {
    isVoting : {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapState('poll', [
      'WEBNextLinkButtonTitle',
      'WEBCanSkip',
      'cornerStyle',
      'fontLoaded',
      'votingEnabled',
      'next',
      'votingComplete'
    ]),
    ...mapGetters('poll', [
      'fontFamilyCSS',
      'nextLink',
      'pollType',
      'isTimerEnded'
    ]),
    ...mapGetters('pollGroup', [
      'hasNextPoll',
      'pollGroupModeActive',
      'isNextPollLoading'
    ]),
    buttonTitle() {
      return this.pollGroupModeActive && (this.hasNextPoll && 'Next' || 'Finish') || this.WEBNextLinkButtonTitle;
    }
  },
  methods: {
    ...mapActions('pollGroup', [
      'nextPoll'
    ]),
    ...mapActions('voter', [
      'switchView'
    ]),
    followNextLink(e) {
      e.preventDefault();
      if (this.pollGroupModeActive) {
        this.hasNextPoll ? this.nextPoll({ force: true }) : this.switchView('congratulations');
      } else if (this.nextLink) {
        window.location.href = this.nextLink;
      }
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
  background-color: var(--button-bg);
  color: var(--button-color);
  cursor: pointer;
  opacity: 0;
  outline: none;
  width: 100%;
  margin: 0 auto;
  min-width: 100px;
  word-break: break-all;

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