import Vue from 'vue';
import Vuex from 'vuex';
import PubNub from 'pubnub';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    loginRequired: false,
    adminTools: false,
    uuid: null,
    channelGroup: null,
    channelGroupConnected: false,
    channelGroupLoaded: false,
    chatApi: null,
    activeUser: null,
    activeChannel: null,
    channels: [],
    users: []
  },
  getters: {
    orderedUsers(state) {
      return state.users.sort((a, b) => {
        if(a.active > b.active) {
          return -1;
        }
        if(a.active < b.active) {
          return 1;
        }
        return 0;
      });
    },
    channelById: (state) => (channelId) => {
      return state.channels.find(({ id }) => id === channelId);
    }
  },
  mutations: {
    setLoginRequired(state, isRequired) {
      state.loginRequired = isRequired;
    },
    setUuid(state, userUuid) {
      state.userUuid = userUuid;
    },
    setActiveUser(state, user) {
      state.activeUser = user;
    },
    setUsers(state, users) {
      state.users = users;
    },
    setChannelGroup(state, channelGroup) {
      state.channelGroup = channelGroup;
    },
    setChannelGroupConnected(state, isConnected) {
      state.channelGroupConnected = isConnected;
    },
    setChannelGroupLoaded(state, isLoaded) {
      state.channelGroupLoaded = isLoaded
    },
    setChatApi(state, chatApi) {
      state.chatApi = chatApi;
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
    sendMessage({ state }, message) {
      state.chatApi.publish(
        {
          channel: state.activeChannel.id,
          message: {
            text: message 
          }
        }
      );
    },
    loadChannels({ state, commit }) {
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

      state.chatApi.channelGroups.listChannels(
        {
          channelGroup: state.channelGroup
        },
        (status, response) => {
          if (status.error) {
            console.log('x', status);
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
                  name: channels.find((c) => c.externalId === channel).name,
                  messages: []
                }
              }
            );

          commit('setChannels', newChannels);
          commit('setActiveChannel', newChannels[0]);
        }
      );
    },
    addChannel({ state }, channelId) {
      state.chatApi.channelGroups.addChannels({
        channels: [channelId],
        channelGroup: state.channelGroup
      });
    },
    removeChannel({ state }, channelId) {
      state.chatApi.channelGroups.removeChannels({
        channels: [channelId],
        channelGroup: state.channelGroup
      });
    },
    async initChannelGroups({ state, commit }, channelGroup) {
      state.chatApi.subscribe({
        channelGroups: [channelGroup],
        withPresence: true
      });
      commit('setChannelGroup', channelGroup);
    },
    async loginActiveUser({ state, dispatch }, { name, email }) {
      await state.chatApi.objects.setUUIDMetadata({
        data: {
          name,
          email
        }
      });
      dispatch('initActiveUser');
    },
    async initActiveUser({ state, commit }) {
      try {
        const { data } = await state.chatApi.objects.getUUIDMetadata();
        commit('setLoginRequired', false);
        commit('setActiveUser', {
          uuid: data.id,
          name: data.name,
          email: data.email
        })
      } catch({ status }) {
        if(status.statusCode === 404) {
          commit('setLoginRequired', true);
        }
      }
    },
    async initUsers({ state, commit }) {
      const { data } = await state.chatApi.objects.getAllUUIDMetadata();
      console.log('users', data);
      commit('setUsers', data.map(({ id: uuid, name, email }) => {
        return {
          uuid,
          name,
          email
        }
      }));
      // const { channels } = await state.chatApi.hereNow({
      //   channelGroups: [state.channelGroup],
      //   includeUUIDs: true,
      //   includeState: true
      // });
      // channels[Object.keys(channels)[0]].occupants.forEach(({ uuid }) => {
      //   commit('setUserActive', uuid);
      // })
    },
    initChatListeners({ commit, dispatch, getters, state }) {
      state.chatApi.addListener({
        message: function(message) {
          console.log('message', message);
          const channel = getters.channelById(message.channel);
          channel.messages = [...channel.messages, {
            text: message.message.text,
            from: message.publisher,
            time: message.timetoken
          }]
        },
        presence: function(presence) {
          console.log('presence', presence);

          // switch(presence.action) {
          //   case 'join':
          //     commit('', presence.uuid);
          //     break;
          // }
        },
        signal: function (s) {
          console.log('signal', s);
        },
        objects: (o) => {
          console.log('objects', o);
        },
        status: (status) => {
          console.log('status', status);

          switch(status.category) {
            case 'PNNetworkIssuesCategory':
              console.error('network problem');
              break;
            default:
              switch(status.operation) {
                case 'PNSubscribeOperation':
                  commit('setChannelGroupConnected', !status.error);
                  commit('setChannelGroupLoaded', true);
                  if(!status.error) {
                    dispatch('loadChannels');
                  }
              }
          }
        }
      });
    },
    initChatApi({ commit }, uuid) {
      commit('setChatApi', new PubNub({
        publishKey: process.env.VUE_APP_PUBNUB_PUBLISH_KEY,
        subscribeKey: process.env.VUE_APP_PUBNUB_SUBSCRIBE_KEY,
        uuid
      }));
      commit('setUuid', uuid);
    }
  },
  modules: {
  }
})
