/* eslint-disable */
export default {
  state: {
    websocketConnected: false
  },
  getters: {
    websocketConnected(state) {
      return state.websocketConnected;
    }
  },
  mutations: {
    SOCKET_ONOPEN(state) {
      console.log('wss open');
      state.websocketConnected = true;
    },
    SOCKET_ONCLOSE(state) {
      console.log('wss close');
      state.websocketConnected = false;
    },
    SOCKET_ONERROR(state, event) {
      console.error('WSS error', event);
    },
    SOCKET_RECONNECT(state, event) {
      console.log('WSS reconnect', event);
    },
    SOCKET_ONMESSAGE() {
      // Handled by action routing; omit per-message logging (hot path during live voting)
    }
  },
  actions: {
    setResults({ dispatch }, data) {
      dispatch('poll/setResults', data);
    },
    setFeedback({ dispatch }, data) {
      dispatch('poll/setFeedback', data);
    },
    updatePollSettings({ dispatch }, data) {
      dispatch('poll/updatePollSettings', data);
    },
    setNewActivePoll({ dispatch }, data) {
      dispatch('poll/setNewActivePoll', data);
    },
    pollGroup({ dispatch, rootState }, data) {
      dispatch('voter/getGameSettings');
      if (rootState.poll.viewType === 'presentation' && rootState.poll.pollId) {
        dispatch('poll/loadPollGroupQuestions');
      }
    }
  }
};
