<template>
  <section :class="{ 
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    fontLoaded
  }">
    <button :style="{ fontFamily: fontFamilyCSS }" v-on:click="submit($event)">{{WEBNextLinkButtonTitle}}</button>
  </section>
</template>

<script>
import { mapState, mapGetters } from 'vuex';

export default {
  name: 'NextButton',
  props: {
  },
  computed: {
    ...mapState([
      'WEBNextPollId',
      'WEBNextLinkButtonTitle',
      'votingEnabled',
      'votingComplete',
      'cornerStyle',
      'fontLoaded'
    ]),
    ...mapGetters(['fontFamilyCSS'])
  },
  methods: {
    // getOptionProps(optionId) {
    //   const props = {};
    //   if(optionId && pollInfo && pollInfo.poll_questions &&
    //     pollInfo.poll_questions[0] &&
    //     pollInfo.poll_questions[0].poll_options) {
    //     var options = pollInfo.poll_questions[0].poll_options;
    //     for(var i = 0; i < options.length; ++i) {
    //       if(optionId === options[i].id) {
    //         props = options[i];
    //         break;
    //       }
    //     }
    //   }
    //   return props;
    // },
    submit(event) {
      event.preventDefault();
      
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
