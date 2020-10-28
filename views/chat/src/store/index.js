import Vue from 'vue';
import Vuex from 'vuex';
import PubNub from 'pubnub';

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    adminTools: true,
    userName: null,
    userUuid: null,
    channelGroup: null,
    communicationApi: null,
    activeChannel: null,
    channels: []
  },
  getters: {
    channelKey: (state) => (channelId) => {
      return `${state.channelGroup}.${channelId}`;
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
    setChannels(state, channels) {
      state.channels = channels;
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
          channel: getters.channelKey(state.activeChannel.id),
          message: {
            text: message 
          }
        }
      );
    },
    async loadChannels({ state, commit }) {
      // TODO: this channel list will come from our api
      const channels = [
        {
          externalId: 'all',
          name: 'Company wide'
        }, {
          externalId: 'engineering',
          name: 'Engineering'
        }
      ];

      state.communicationApi.channelGroups.listChannels(
        {
          channelGroup: state.channelGroup
        },
        (status, response) => {
          if (status.error) {
            console.log("operation failed w/ error:", status);
            return;
          }

          const newChannels = response.channels
            .filter(
              (channel) => {
                return channels.find((c) => c.externalId === channel)
              }
            )
            .map(
              (channel) => {
                return {
                  id: channel,
                  name: channels.find((c) => c.externalId === channel).name
                }
              }
            );

          commit('setChannels', newChannels);
          commit('setActiveChannel', newChannels[0]);
        }
      );
    },
    addChannel({ state }, channelId) {
      state.communicationApi.channelGroups.addChannels({
        channels: [channelId],
        channelGroup: state.channelGroup
      });
    },
    removeChannel({ state }, channelId) {
      state.communicationApi.channelGroups.removeChannels({
        channels: [channelId],
        channelGroup: state.channelGroup
      });
    },
    async initChannels({ commit, state, dispatch }, channelGroup) {
      state.communicationApi.subscribe({
        channelGroups: [channelGroup],
        withPresence: true
      });
      commit('setChannelGroup', channelGroup);
      await dispatch('loadChannels');
    },
    initCommunicationListeners({ state }) {
      state.communicationApi.addListener({
        signal: function (s) {
          console.log('signal', s);
        },
        objects: (o) => {
          console.log('objects', o);
        },
        status: (s) => {
          console.log('status', s);
        }
      });
    },
    initCommunicationApi({ commit }, userUuid) {
      commit('setCommunicationApi', new PubNub({
        publishKey: process.env.VUE_APP_PUBNUB_PUBLISH_KEY,
        subscribeKey: process.env.VUE_APP_PUBNUB_SUBSCRIBE_KEY,
        uuid: userUuid
      }));
      commit('setUserUuid', userUuid);
    }
  },
  modules: {
  }
})
