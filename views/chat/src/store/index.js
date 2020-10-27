import Vue from 'vue';
import Vuex from 'vuex';
import PubNub from 'pubnub';

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    userUuid: null,
    channelGroup: null,
    communicationApi: null,
    activeChannel: null,
    // this list will come from ballot
    channels: [
      'all'
    ]
  },
  getters: {
    getActiveChannelName(state) {
      return `${state.channelGroup}.${this.activeChannel}`;
    }
  },
  mutations: {
    setUserUuid(state, userUuid) {
      state.userUuid = userUuid;
    },
    setChannelGroup(state, channelGroup) {
      state.channelGroup = channelGroup;
    },
    setCommunicationApi(state, communicationApi) {
      state.communicationApi = communicationApi;
    },
    setActiveChannel(state, channel) {
      state.activeChannel = channel;
    }
  },
  actions: {
    setActiveChannel({ commit }, channel) {
      commit('setActiveChannel', channel);
    },
    sendMessage({ state, getters }, message) {
      state.communicationApi.publish(
        {
          channel: getters.getActiveChannelName,
          message: {
            text: message 
          }
        }
      );
    },
    setChannelGroup({ commit, state }, channelGroup) {
      state.communicationApi.subscribe({
        channelGroups: [channelGroup],
        withPresence: true
      });
      commit('setChannelGroup', channelGroup);
    },
    initCommunicationApi({ commit }, userUuid) {
      commit('setCommunicationApi', new PubNub({
        publishKey: process.env.PUBNUB_PUBLISH_KEY,
        subscribeKey: process.env.PUBNUB_SUBSCRIBE_KEY,
        uuid: userUuid
      }));
      commit('setUserUuid', userUuid);
    }
  },
  modules: {
  }
})
