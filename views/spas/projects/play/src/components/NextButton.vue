<template>
  <section :class="{
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    fontLoaded
  }">
    <button :style="{ fontFamily: fontFamilyCSS }" @click="followNextLink">{{buttonTitle}}</button>
  </section>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';

export default {
  name: 'NextButton',
  props: {
  },
  computed: {
    ...mapState('poll', [
      'WEBNextLinkButtonTitle',
      'cornerStyle',
      'fontLoaded'
    ]),
    ...mapGetters('poll', [
      'fontFamilyCSS',
      'nextLink'
    ]),
    ...mapGetters('pollGroup', [
      'hasNextPoll',
      'pollGroupModeActive'
    ]),
    buttonTitle() {
      return this.pollGroupModeActive && (this.hasNextPoll && 'Next Question' || 'View Results') || this.WEBNextLinkButtonTitle;
    }
  },
  methods: {
    ...mapActions('pollGroup', [
      'nextPoll'
    ]),
    followNextLink(e) {
      e.preventDefault();
      console.log('this.nextLink', this.nextLink, this.pollGroupModeActive, this.hasNextPoll);
      if (this.pollGroupModeActive) {
        this.hasNextPoll && this.nextPoll();
        !this.hasNextPoll && console.log('show results');
      } else {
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