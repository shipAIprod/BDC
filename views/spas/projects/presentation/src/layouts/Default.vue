<template>
  <main class="ex">
    <div class="ex-side">
      <info-side />
    </div>
    <div class="ex-content">
      <poll />
    </div>
    <Control />
    <Settings :isVisible="showSettings" />
    <Instructions :isVisible="false" />
    <notifications group="general" position="top right" />
  </main>
</template>

<script>
import Control from '../components/control';
import InfoSide from '../components/info-side';
import Poll from '../components/poll';
import Settings from '../components/settings';
import Instructions from '../components/instructions';
import utils from '../../../common/utils';
import { mapActions, mapGetters, mapState, mapMutations } from 'vuex';

export default {
  components: {
    Control,
    InfoSide,
    Poll,
    Settings,
    Instructions
  },
  data() {
    return {
      connectionQueue: []
    }
  },
  methods: {
    ...mapActions([
      'getUserInfo',
      'loadPollSettings',
      'loadPollResults',
      'getPageSettings'
    ]),
    ...mapMutations([
      'setPollId'
    ])
  },
  computed: {
    ...mapState({
      websocketConnected: (state) => state.poll.websocketConnected,
      accountName: (state) => state.user.accountName,
      showSettings: (state) => state.pageSettings.showSettings
    }),
    ...mapGetters([
      'pollId',
      'oldPollId'
    ])
  },
  watch: {
    // @todo: Port these changes to the play template as well, if all is good
    websocketConnected(connected) {
      if (!connected || !this.connectionQueue.length) return;
      while (this.connectionQueue.length) {
        this.$socket.sendObj(this.connectionQueue.pop());
      }
    },
    accountName() {
      const connectionRequests = [{
        action: 'join',
        groupName: `/poll:${this.accountName}`
      }];
      if (!this.websocketConnected) {
        this.connectionQueue = [...this.connectionQueue, ...connectionRequests];
      } else {
        while (connectionRequests.length) {
          this.$socket.sendObj(connectionRequests.pop());
        }
      }
    },
    pollId(newPollId) {
      if (this.oldPollId === newPollId) return;
      const connectionRequests = [{
        action: 'join',
        groupName: `/poll:${newPollId}`
      }];
      this.oldPollId && connectionRequests.push({
        action: 'leave',
        groupName: `/poll:${this.oldPollId}`
      });
      if (!this.websocketConnected) {
        this.connectionQueue = [...this.connectionQueue, ...connectionRequests];
      } else {
        while (connectionRequests.length) {
          this.$socket.sendObj(connectionRequests.pop());
        }
      }
    }
  },
  async mounted() {
    try {
      const queryPollId = utils.getQueryParam('id');
      queryPollId && this.setPollId(queryPollId);
      await utils.wait();
      await this.loadPollSettings();
      await this.getUserInfo();
      await this.loadPollResults();
      await this.getPageSettings();
    } catch (e) {
      console.log('test', e);
      this.$notify({
        group: 'general',
        title: 'Unable to load the poll',
        text: 'Please ensure you\'re signed in, and that your session has not expired',
        type: 'error',
        duration: 5000
      });
    }
  }
}
</script>

<style scoped lang="scss">
.ex {
  display: flex;
  height: 100vh;
  padding: $wrapper-padding;
}
.ex-side {
  flex: 0 0 auto;
  width: $side-width;
  display: flex;
  align-items: center;
  padding-right: $wrapper-padding
}
.ex-content {
  flex: 1 1 auto;
}
</style>
