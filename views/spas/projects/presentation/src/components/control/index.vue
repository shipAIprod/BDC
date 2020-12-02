<template>
  <!-- Presentation Controls -->
  <section class="ex-ctrl">
    <div class="ex-ctrl-drag">
      <svg-icon icon="drag"></svg-icon>
    </div>
    <div class="ex-ctrl-main">
      <a href="#" class="btn btn-outline" v-on:click="toggleActive">
        <svg-icon :icon="isActive ? 'close' : 'play'"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline btn-small">
        <svg-icon icon="percent"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline" v-on:click="loadPreviousPoll">
        <svg-icon icon="angle-left"></svg-icon>
      </a>
      <a href="#" class="btn btn-outline" v-on:click="loadNextPoll">
        <svg-icon icon="angle-right"></svg-icon>
      </a>
    </div>
    <div class="ex-ctrl-sec">
      <a href="#" class="btn btn-simple">
        Hide <br/>results
      </a>
      <a href="#" class="btn btn-simple">
        Hide <br/>instructions
      </a>
      <a href="#" class="btn btn-simple" v-if="false">
        Remote <br/>control
      </a>
    </div>
    <div class="ex-ctrl-third">
      <a href="#" class="btn btn-simple">
        <svg-icon icon="fullscreen"></svg-icon>
      </a>
      <a href="#" class="btn btn-simple">
        <svg-icon icon="settings"></svg-icon>
      </a>
    </div>
  </section>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';
import utils from '../../../../common/utils';
import SvgIcon from './../svg-icon';

export default {
  name: 'control',
  components: {
    'svg-icon': SvgIcon
  },
  computed: {
    ...mapState({
      isActive: state => state.poll.isActive
    })
  },
  methods: {
    ...mapMutations({
      setPollId: mutations => mutations.poll.setPollId
    }),
    ...mapActions([
      'getNextPollId',
      'getPreviousPollId',
      'loadPollSettings',
      'loadPollResults',
      'getPageSettings',
      'toggleActive'
    ]),
    async loadNextPoll() {
      try {
        const pollId = await this.getNextPollId();
        this.setPollId(pollId);
        await utils.wait();
        await this.loadPollSettings();
        await this.loadPollResults();
        await this.getPageSettings();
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
    async loadPreviousPoll() {
      try {
        const pollId = await this.getPreviousPollId();
        this.setPollId(pollId);
        await utils.wait();
        await this.loadPollSettings();
        await this.loadPollResults();
        await this.getPageSettings();
      } catch (e) {
        this.$notify({
          group: 'general',
          title: 'Not found',
          text: 'No prior poll found',
          type: 'warning',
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
