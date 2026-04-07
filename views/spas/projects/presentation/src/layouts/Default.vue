<template>
  <main class="ex" :class="{'darktheme': darkMode, 'ppt-host': isPowerPointView}">
    <div class="preloader-container" v-if="!isLoaded">
      <svg-icon icon="preloader"></svg-icon>
    </div>
    <div class="ex-side" :class="{'hide': !showInstructions }">
      <info-side />
    </div>
    <div class="ex-content">
      <poll />
    </div>
    <Control />
    <Settings v-if="showSettings" />
<!--    <Instructions v-if="showInstructions" />-->
    <notifications group="general" position="top right" />
  </main>
</template>

<script>
import Control from '../components/control';
import InfoSide from '../components/info-side';
import Poll from '../components/poll';
import Settings from '../components/settings';
// import Instructions from '../components/instructions';
import WebFont from 'webfontloader';
import utils from '../../../common/utils';
import SvgIcon from '../components/svg-icon';
import { mapActions, mapGetters, mapState, mapMutations } from 'vuex';

export default {
  components: {
    Control,
    InfoSide,
    Poll,
    Settings,
    SvgIcon
    // Instructions
  },
  data() {
    return {
      loaded: false,
      connectionQueue: [],
      refreshIntervalId: null,
      diagnosticsIntervalId: null,
      feedbackRefreshIntervalId: null,
      lastStaleSyncAt: 0,
      mountedAt: 0
    }
  },
  methods: {
    ...mapActions('poll', [
      'loadPollSettings',
      'loadPollResults',
      'loadWordCloudResults',
      'loadQaResults',
      'loadPollFeatures',
      'checkNextPoll',
      'loadPollGroupQuestions'
    ]),
    ...mapActions([
      'getUserInfo',
      'loadPageSettings'
    ]),
    ...mapMutations('poll', [
      'setPollId',
      'setWebsocketSetup'
    ]),
    ...mapMutations([
      'setLoaded'
    ]),
    startPeriodicResultsRefresh() {
      if (this.refreshIntervalId) return;
      if (['wordCloud', 'qa'].includes(this.pollType)) return;
      const REFRESH_MS = 15000;
      this.refreshIntervalId = setInterval(() => {
        if (this.pollId && this.websocketConnected) {
          this.loadPollResults();
        }
      }, REFRESH_MS);
    },
    stopPeriodicResultsRefresh() {
      if (this.refreshIntervalId) {
        clearInterval(this.refreshIntervalId);
        this.refreshIntervalId = null;
      }
    },
    startResultsDiagnostics() {
      if (this.diagnosticsIntervalId) return;
      if (['wordCloud', 'qa'].includes(this.pollType)) return;
      this.mountedAt = Date.now();
      const DIAG_MS = 5000;
      const STALE_SYNC_COOLDOWN_MS = 5000;
      const STALE_MS = 5000;
      const NO_MESSAGES_GRACE_MS = 20000;
      this.diagnosticsIntervalId = setInterval(() => {
        this.$store.dispatch('poll/logResultsDiagnostics');
        const now = Date.now();
        const canSync = this.pollId && (now - this.lastStaleSyncAt) > STALE_SYNC_COOLDOWN_MS;
        const diagnostics = this.$store.state.poll.resultsDiagnostics || {};
        const hasMessages = (diagnostics.messagesReceived || 0) > 0;
        const lastReceivedAt = diagnostics.lastReceivedAt || 0;
        const lagMs = lastReceivedAt > 0 ? now - lastReceivedAt : null;
        const staleNow = hasMessages && lastReceivedAt > 0 && (now - lastReceivedAt) > STALE_MS;
        if (this.pollId && ['poll', 'ranking'].includes(this.pollType)) {
          console.log(
            '[WS] tick pollId=%s connected=%s hasMessages=%s lag=%s stale=%s canSync=%s neverReceived=%s',
            this.pollId,
            this.websocketConnected,
            hasMessages,
            lagMs != null ? `${lagMs}ms` : 'n/a',
            staleNow,
            canSync,
            this.resultsNeverReceived
          );
        }
        if (staleNow && canSync) {
          this.lastStaleSyncAt = now;
          console.warn('[WS] Stale: no vote messages for 5s - syncing from API');
          if (this.$socket && this.$socket.close) {
            this.$socket.close();
          }
          this.loadPollResults({ forceRefresh: true });
        } else if (staleNow && !canSync) {
          console.log(
            '[WS] Stale but cooling down pollId=%s cooldownLeft=%dms',
            this.pollId,
            Math.max(0, STALE_SYNC_COOLDOWN_MS - (now - this.lastStaleSyncAt))
          );
        } else if (this.resultsNeverReceived && this.pollId && (now - this.mountedAt) > NO_MESSAGES_GRACE_MS && canSync) {
          this.lastStaleSyncAt = now;
          console.warn('[WS] No vote messages received for 20s - reconnecting and syncing from API');
          if (this.$socket && this.$socket.close) {
            this.$socket.close();
          }
          this.loadPollResults({ forceRefresh: true });
        } else if (this.resultsNeverReceived && this.pollId && (now - this.mountedAt) > NO_MESSAGES_GRACE_MS && !canSync) {
          console.log(
            '[WS] No-messages fallback waiting cooldown pollId=%s cooldownLeft=%dms',
            this.pollId,
            Math.max(0, STALE_SYNC_COOLDOWN_MS - (now - this.lastStaleSyncAt))
          );
        }
      }, DIAG_MS);
    },
    stopResultsDiagnostics() {
      if (this.diagnosticsIntervalId) {
        clearInterval(this.diagnosticsIntervalId);
        this.diagnosticsIntervalId = null;
      }
    },
    startFeedbackRefresh() {
      this.stopFeedbackRefresh();
      if (!['wordCloud', 'qa'].includes(this.pollType)) return;
      const REFRESH_MS = 10000;
      this.feedbackRefreshIntervalId = setInterval(() => {
        if (!this.pollId) return;
        if (this.pollType === 'qa') {
          this.loadQaResults(this.accountName);
        } else if (this.pollType === 'wordCloud') {
          this.loadWordCloudResults(this.accountName);
        }
      }, REFRESH_MS);
    },
    stopFeedbackRefresh() {
      if (this.feedbackRefreshIntervalId) {
        clearInterval(this.feedbackRefreshIntervalId);
        this.feedbackRefreshIntervalId = null;
      }
    }
  },
  computed: {
    ...mapState({
      websocketSetup: (state) => state.poll.websocketSetup,
      accountName: (state) => state.user.accountName
    }),
    ...mapGetters('poll', [
      'pollId',
      'pollType',
      'oldPollId',
      'pollWebsocketRequests',
      'resultsStale',
      'resultsNeverReceived'
    ]),
    ...mapGetters([
      'showSettings',
      'showInstructions',
      'accountNameWebsocketRequests',
      'darkMode',
      'isLoaded',
      'fontFamily'
    ]),
    ...mapGetters([
      'websocketConnected'
    ]),
    isPowerPointView() {
      return utils.getQueryParam('ppt') === '1';
    }
  },
  watch: {
    // @todo: Port these changes to the play template as well, if all is good
    websocketConnected(connected) {
      console.log('websocketConnected', connected, this.pollId, this.accountName);
      if (this.pollId && ['poll', 'ranking'].includes(this.pollType)) {
        console.log('[PollResults] WS %s pollId=%s', connected ? 'connected' : 'disconnected', this.pollId);
      }
      if (!connected) return;

      for (const request of [...this.accountNameWebsocketRequests, { action: 'join', groupName: `/poll:${this.pollId}` }]) {
        this.$socket.sendObj(request);
      }
    },
    accountName(test) {
      console.log('accountName', test, this.websocketConnected);
      if (!this.websocketConnected) {
        this.connectionQueue = [...this.connectionQueue, ...this.accountNameWebsocketRequests];
      } else {
        for (const request of this.accountNameWebsocketRequests) {
          this.$socket.sendObj(request);
        }
      }
    },
    pollId(newPollId) {
      if (this.oldPollId === newPollId) return;
      if (!this.websocketConnected) {
        this.connectionQueue = [...this.connectionQueue, ...this.pollWebsocketRequests];
      } else {
        for (const request of this.pollWebsocketRequests) {
          this.$socket.sendObj(request);
        }
      }
    },
    pollType() {
      this.startFeedbackRefresh();
    }
  },
  async mounted() {
    try {
      const queryPollId = +utils.getQueryParam('id');
      queryPollId && this.setPollId(queryPollId);
      await utils.wait();
      await this.checkNextPoll();
      await this.loadPollSettings();
      await this.loadPollGroupQuestions();
      const type = this.pollType;
      if (type === 'wordCloud') {
        await this.getUserInfo();
        await Promise.all([
          this.loadPollFeatures(),
          this.loadWordCloudResults(this.accountName)
        ]);
      } else if (type === 'qa') {
        await this.getUserInfo();
        await Promise.all([
          this.loadPollFeatures(),
          this.loadQaResults(this.accountName)
        ]);
      } else {
        await Promise.all([
          this.loadPollResults(),
          this.loadPollFeatures(),
          this.getUserInfo()
        ]);
      }
      await this.loadPageSettings();
      this.fontFamily && WebFont.load({
        google: {
          families: [this.fontFamily]
        }
      });
      this.setLoaded(true);
      // this.startPeriodicResultsRefresh(); // Disabled: rely on WebSocket for real-time updates
      this.startResultsDiagnostics();
      this.startFeedbackRefresh();
    } catch (e) {
      this.setLoaded(true);
      this.$notify({
        group: 'general',
        title: 'Unable to load the poll',
        text: 'Please ensure you\'re signed in, and that your session has not expired',
        type: 'error',
        duration: 5000
      });
    }
  },
  beforeDestroy() {
    // this.stopPeriodicResultsRefresh(); // Disabled with startPeriodicResultsRefresh
    this.stopResultsDiagnostics();
    this.stopFeedbackRefresh();
  }
}
</script>

<style scoped lang="scss">
.ex {
  display: flex;
  height: 100vh;
  padding: $wrapper-padding;
  overflow: hidden;
}
.ex-side {
  flex: 0 0 auto;
  width: $side-width;
  display: flex;
  align-items: center;
  padding-right: $wrapper-padding;
  justify-content: center;
  &.hide {
    display: none;
  }
}
.ex-content {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}
.ex.ppt-host {
  padding: 12px;
}
.ex.ppt-host .ex-side {
  width: 190px;
  padding-right: 12px;
}
.ex.ppt-host .ex-content {
  overflow-y: auto;
  overflow-x: hidden;
}
.darktheme {
  background-color: #2F323B;
  color: white;
}
.preloader-container {
  position: absolute;
  background: #ffffffd9;
  height: 100%;
  width: 100%;
  z-index: 9;
  margin: -20px;
  ::v-deep svg {
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    position: absolute;
  }
}

@media only screen and (max-width: 1200px) {
  .ex {
    padding: 1.6vw;
  }
  .ex-side {
    width: 17vw;
  }
}
</style>
