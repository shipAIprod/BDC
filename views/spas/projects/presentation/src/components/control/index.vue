<template>
  <!-- Presentation Controls -->
  <section class="ex-ctrl" draggable="true" ref="exCtrl" @mousedown="dragMouseDown">
    <div class="ex-ctrl-drag" @mousedown="dragMouseDown">
      <svg-icon icon="drag"></svg-icon>
    </div>
    <div class="ex-ctrl-main">
        <a href="#" class="btn btn-outline" @click="goToPPTAddinPollsPage" v-if="inPPT">
        <fa-icon icon="list-ul" />
      </a>
      <a href="#" class="btn btn-outline" @click="changeActiveState" v-if="canStartStopPolls">
        <svg-icon :icon="isActive ? 'pause' : 'play'"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline" :class="{'btn-disabled': !hasPreviousPoll || !pollId}" @click="loadPreviousPoll">
        <svg-icon icon="angle-left" :colorClass="hasPreviousPoll ? 'white' : 'disabled'"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline" :class="{'btn-disabled': position === 1 || !pollId}" @click="loadNextPoll">
        <svg-icon icon="angle-right" :colorClass="position === 1 || !pollId ? 'disabled' : 'white' "></svg-icon>
      </a>
      <a href="#" class="btn btn-outline btn-small" v-if="pollType === 'poll'" @click="togglePageSetting('showPercentages');">
        <svg-icon :icon="showPercentages ? 'number' : 'percent'"></svg-icon>
      </a>
    </div>
    <div class="ex-ctrl-sec">
      <a href="#" v-if="pollType === 'poll'" class="btn btn-simple" @click="togglePageSetting('hideResults');">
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
      <a href="#" class="btn btn-simple" @click="toggleFullScreen" v-if="!inPPT">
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
      inPPT: false,
      positions: {
        clientX: undefined,
        clientY: undefined,
        movementX: 0,
        movementY: 0
      }
    };
  },
  computed: {
    ...mapGetters([
      'showInstructions',
      'hideResults',
      'pptAddinMainPage',
      'showPercentages'
    ]),
    ...mapGetters('poll', [
      'pollType',
      'pollId'
    ]),
    ...mapState({
      isActive: (state) => state.poll.isActive,
      accountName: (state) => state.user.accountName,
      position: (state) => state.poll.position,
      hasPreviousPoll: (state) => state.poll.hasPreviousPoll,
      canStartStopPolls: (state) => (state.poll.permissions || {}).canStartStopPolls || false
    })
  },
  created() {
    window.addEventListener('resize', this.fixPosition);
    window.addEventListener('keydown', this.loadPage);
  },
  destroyed() {
    window.removeEventListener('resize', this.fixPosition);
    window.removeEventListener('keydown', this.loadPage);
  },
  methods: {
    ...mapMutations('poll', [
      'setPollId'
    ]),
    ...mapMutations([
      'setLoaded'
    ]),
    ...mapActions('poll', [
      'getNextPollId',
      'getPreviousPollId',
      'loadPollSettings',
      'loadPollResults',
      'loadWordCloudResults',
      'loadQaResults',
      'toggleActive',
      'resetStateData',
      'checkPreviousPoll'
    ]),
    ...mapActions([
      'togglePageSetting',
      'loadPageSettings'
    ]),
    ...mapActions({
      'resetPollStore': 'poll/resetStateData',
      'resetPageSettingsStore': 'resetStateData'
    }),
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
    async loadPoll(pollId) {
      this.resetPollStore();
      this.resetPageSettingsStore();

      this.setPollId(pollId);
      this.inPPT = await this.isPptAddIn();
      await utils.wait();
      await this.loadPollSettings();
      switch (this.pollType) {
        case 'wordCloud':
          await this.loadWordCloudResults(this.accountName);
          break;
        case 'qa':
          await this.loadQaResults(this.accountName);
          break;
        default:
          await this.loadPollResults();
      }
      await this.loadPageSettings();
    },
    async loadNextPoll() {
      try {
        if (this.position === 1) return;
        const pollId = await this.getNextPollId();
        await this.loadPoll(pollId);
        this.setLoaded(true);
      } catch (e) {
        this.setLoaded(true);
        this.$notify({
          group: 'general',
          title: 'Not found',
          text: 'No later poll found',
          type: 'warning',
          duration: 5000
        });
      }
    },
    async toggleFullScreen() {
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
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
          } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
          await utils.wait(500);
          if (document.body.clientHeight < this.positions.clientY) {
            this.$refs.exCtrl.style.top = `${document.body.clientHeight - 65}px`;
          }
        }
      }
    },
    fixPosition() {
      if (document.body.clientHeight < this.positions.clientY) {
        this.$refs.exCtrl.style.top = `${document.body.clientHeight - 65}px`;
      }
      if (document.body.clientWidth < this.positions.clientX) {
        this.$refs.exCtrl.style.left = '50px';
      }
    },
    loadPage(event) {
      if (event.defaultPrevented) return;
      let handled = false;
      if (event.key !== undefined) {
        if (event.key === 'ArrowLeft') {
          this.loadPreviousPoll()
        } else if (event.key === 'ArrowRight') {
          this.loadNextPoll();
        }
        handled = true;
      } else if (event.keyCode !== undefined) {
        if (event.keyCode === 37) {
          this.loadPreviousPoll()
        } else if (event.keyCode === 39) {
          this.loadNextPoll();
        }
        handled = true;
      }
      if (handled) event.preventDefault();
    },
    async loadPreviousPoll() {
      try {
        if (!this.hasPreviousPoll) return;
        const pollId = await this.getPreviousPollId();
        await this.loadPoll(pollId);
        await this.checkPreviousPoll();
        this.setLoaded(true);
      } catch (e) {
        this.setLoaded(true);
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
        this.$notify({
          group: 'general',
          title: `Unable to ${this.isActive ? 'stop' : 'start'} poll`,
          text: `Please ensure you're logged in`,
          type: 'error',
          duration: 5000
        });
      }
    },
    dragMouseDown(event) {
      event.preventDefault();
      this.positions.clientX = event.clientX;
      this.positions.clientY = event.clientY;
      document.onmousemove = this.elementDrag;
      document.onmouseup = this.closeDragElement;
    },
    elementDrag(event) {
      event.preventDefault();
      this.positions.movementX = this.positions.clientX - event.clientX;
      this.positions.movementY = this.positions.clientY - event.clientY;
      this.positions.clientX = event.clientX;
      this.positions.clientY = event.clientY;
      this.$refs.exCtrl.style.top = `${this.$refs.exCtrl.offsetTop - this.positions.movementY}px`;
      this.$refs.exCtrl.style.left = `${this.$refs.exCtrl.offsetLeft - this.positions.movementX}px`;
      this.fixPosition();
    },
    closeDragElement() {
      document.onmouseup = null;
      document.onmousemove = null;
    }
  },
  async mounted() {
    this.inPPT = await this.isPptAddIn();
  }
}
</script>

<style scoped lang="scss">
.ex-ctrl {
  position: fixed;
  left: 50px;
  top: calc(100% - 60px);
  background-color: rgba($main, .9);
  backdrop-filter: blur(3px);
  border-radius: $wrapper-padding;
  display: flex;
  padding: 6px 12px;
  padding-left: 0;
  z-index: 10;
  transition: box-shadow .3s ease-out;
  &:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,.12);
    cursor: move;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
}
.ex-ctrl-drag {
  display: flex;
  align-items: center;
  padding: 0 10px;
  transition: opacity .25s;
  opacity: .8;
  &:hover {
    opacity: 1;
  }
  .svg-container {
    pointer-events: none;
  }
}
.ex-ctrl-main {
  display: flex;
  .btn {
    + .btn {
      margin-left: 2px;
    }
  }
  svg path {
    fill: #ffffff;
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
  &:not(.btn-disabled):hover {
    background-color: rgba($color-white, .1);
    color: $color-white;
  }
  &.btn-disabled {
    cursor: auto;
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

@media only screen and (max-width: 1000px) {
  .btn-outline {
    padding: 0.8vw 1.2vw;
    min-width: 5vw;
  }
  .btn-simple {
    padding: 0.4vw 1.8vw;
    font-size: 0.7rem;
  }
  .ex-ctrl-main {
    ::v-deep .svg-container {
      svg {
        height: 17px;
      }
    }
  }
  .ex-settings-body {
    padding: 0 20px;
  }
  .ex-settings-head,
  .ex-settings-foot {
    padding: 20px;
  }
  .ex-settings {
    width: 350px;
  }
}

@media only screen and (max-width: 750px) {
  .btn-outline {
    min-width: 6vw;
  }
}
</style>
