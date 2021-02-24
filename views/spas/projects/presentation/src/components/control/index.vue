<template>
  <!-- Presentation Controls -->
  <section class="ex-ctrl">
    <div class="ex-ctrl-drag">
      <svg-icon icon="drag"></svg-icon>
    </div>
    <div class="ex-ctrl-main">
      <a href="#" class="btn btn-outline" @click="goToPPTAddinPollsPage" v-if="showPollPageButton">
        <fa-icon icon="list-ul" />
      </a>
      <a href="#" class="btn btn-outline" @click="changeActiveState">
        <svg-icon :icon="isActive ? 'close' : 'play'"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline btn-small" v-if="pollType === 'poll'" @click="togglePageSetting('showPercentages');">
        <svg-icon icon="percent"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline" @click="loadPreviousPoll">
        <svg-icon icon="angle-left"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline" @click="loadNextPoll">
        <svg-icon icon="angle-right"></svg-icon>
      </a>
    </div>
    <div class="ex-ctrl-sec">
      <a href="#" class="btn btn-simple" @click="togglePageSetting('hideResults');">
        {{ hideResults ? 'Show' : 'Hide' }} <br/>results
      </a>
      <a href="#" class="btn btn-simple" @click="togglePageSetting('showInstructions');">
        {{ showInstructions ? 'Hide' : 'Show' }} <br/>instructions
      </a>
      <a href="#" class="btn btn-simple" v-if="false">
        Remote <br/>control
      </a>
    </div>
    <div class="ex-ctrl-third">
      <a href="#" class="btn btn-simple" @click="toggleFullScreen">
        <svg-icon icon="fullscreen"></svg-icon>
      </a>
      <a href="#" class="btn btn-simple" @click="togglePageSetting('showSettings');">
        <svg-icon icon="settings"></svg-icon>
      </a>
    </div>
  </section>
</template>

<script>
import { mapActions, mapMutations, mapState, mapGetters } from 'vuex';
import utils from '../../../../common/utils';
import SvgIcon from './../svg-icon';

export default {
  name: 'control',
  components: {
    'svg-icon': SvgIcon
  },
  data() {
    return {
      showPollPageButton: false
    };
  },
  computed: {
    ...mapGetters([
      'showInstructions',
      'hideResults',
      'pptAddinMainPage'
    ]),
    ...mapState({
      isActive: (state) => state.poll.isActive
    })
  },
  methods: {
    ...mapMutations('poll', [
      'setPollId'
    ]),
    ...mapActions('poll', [
      'getNextPollId',
      'getPreviousPollId',
      'loadPollSettings',
      'loadPollResults',
      'toggleActive',
      'pollType'
    ]),
    ...mapActions([
      'togglePageSetting',
      'loadPageSettings'
    ]),
    goToPPTAddinPollsPage() {
      window.location.href = this.pptAddinMainPage;
      // @todo: Google slides integration
    },
    isPptAddIn() {
      return new Promise((y) => {
        Office.initialize = function () {};
        Office.onReady((info) =>
          y(info && info.host && info.platform)
        );
      });
    },
    async loadNextPoll() {
      try {
        const pollId = await this.getNextPollId();
        this.setPollId(pollId);
        this.showPollPageButton = await this.isPptAddIn();
        await utils.wait();
        await this.loadPollSettings();
        await this.loadPollResults();
        await this.loadPageSettings();
      } catch (e) {
        this.$notify({
          group: 'general',
          title: 'Not found',
          text: 'No later poll found',
          type: 'warning',
          duration: 5000
        });
      }
    },
    toggleFullScreen() {
      if (!document.fullscreenElement &&
        !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen();
        } else if (document.documentElement.msRequestFullscreen) {
          document.documentElement.msRequestFullscreen();
        } else if (document.documentElement.mozRequestFullScreen) {
          document.documentElement.mozRequestFullScreen();
        } else if (document.documentElement.webkitRequestFullscreen) {
          document.documentElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    },
    async loadPreviousPoll() {
      try {
        const pollId = await this.getPreviousPollId();
        this.setPollId(pollId);
        await utils.wait();
        await this.loadPollSettings();
        await this.loadPollResults();
        await this.loadPageSettings();
      } catch (e) {
        this.$notify({
          group: 'general',
          title: 'Not found',
          text: 'No earlier poll found',
          type: 'warning',
          duration: 5000
        });
      }
    },
    async changeActiveState() {
      try {
        await this.toggleActive();
      } catch (e) {
        console.log('test', e);
        this.$notify({
          group: 'general',
          title: `Unable to ${this.isActive ? 'stop' : 'start'} poll`,
          text: `Please ensure you're logged in`,
          type: 'error',
          duration: 5000
        });
      }
    }
  }
}
</script>

<style scoped lang="scss">
.ex-ctrl {
  position: fixed;
  left: 50px;
  bottom: 50px;
  background-color: rgba($main, .9);
  border-radius: $wrapper-padding;
  display: flex;
  padding: 6px 12px;
  z-index: 1000;
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
}
.ex-ctrl-drag {
  display: flex;
  align-items: center;
  padding-right: 6px;
}
.ex-ctrl-main {
  display: flex;
  .btn {
    + .btn {
      margin-left: 2px;
    }
  }
}
.ex-ctrl-sec {
  display: flex;
}
.ex-ctrl-third {
  display: flex;
}
.btn-outline {
  padding: 10px 18px;
  border-radius: $wrapper-padding;
  min-width: 64px;
  box-shadow: inset 0 0 0 1px rgba($color-white, .1);
  &:hover {
    background-color: rgba($color-white, .1);
    color: $color-white;
  }
}
.btn-small {
  min-width: inherit;
}
.btn-simple {
  padding: 6px 18px;
  border-radius: $wrapper-padding;
  text-align: center;
  color: rgba($color-white, .8);
  line-height: 1.2em;
  font-size: .82rem;
  text-decoration: none;
  &:hover {
    background-color: rgba($color-white, .1);
    color: $color-white;
  }
}
</style>
