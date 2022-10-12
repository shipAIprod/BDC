<template>
  <button :style="{ fontFamily: fontFamilyCSS }" 
    @click="switchView('summary')"
  >Summary
  </button>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';

export default {
  name: 'SummaryButton',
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
      'pollGroupModeActive',
      'isNextPollLoading'
    ])
  },
  methods: {
    ...mapActions('voter', [
      'switchView'
    ])
  }
}
</script>

<style scoped lang="scss">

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
  // opacity: 0;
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