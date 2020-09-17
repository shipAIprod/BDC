<template>
  <section :class="{ 
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    fontLoaded
  }">
    
  </section>
</template>

<script>
import { mapState, mapGetters } from 'vuex';

export default {
  name: 'StoryButton',
  props: {
  },
  computed: {
    ...mapState([
      'cornerStyle',
      'fontLoaded'
    ]),
    ...mapGetters([
      'fontFamilyCSS',
      'formattedWEBStoryLinkURL'
    ])
  },
  // WEBStoryLinkURL(state) {
  //   if (pollInfo.poll_setting.WEBStoryLinkURL && !pollInfo.poll_setting.WEBStoryLinkURL.lastIndexOf('http', 0) === 0) {
  //     pollInfo.poll_setting.WEBStoryLinkURL = 'http://' + pollInfo.poll_setting.WEBStoryLinkURL;
  //   }
  //   return 
  // },
  methods: {
    submit(event) {
      event.preventDefault();
      window.location.href = this.formattedWEBStoryLinkURL;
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
