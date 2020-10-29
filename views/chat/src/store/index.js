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
    users: {},
  },
  getters: {
    activeUsers(state) {
      const activeUsers = {};
      for(let key in state.users) {
        if(state.users[key].active) {
          activeUsers[key] = state.users[key];
        }
      }
      return activeUsers;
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
    addUser(state, { uuid }) {
      console.log('add user', uuid);
      state.users[uuid] = {
        ...state.users[uuid],
        uuid
      }
      state.users = {
        ...state.users,
      }
    },
    setUserActive(state, uuid) {
      if(state.users[uuid]) {
        state.users[uuid].active = true;
      }
    },
    setUserInactive(state, uuid) {
      if(state.users[uuid]) {
        state.users[uuid].active = false;
      }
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
    },
    setChannelMessages(state, { channelId, messages }) {
      const channel = state.channels.find(({ id }) => id === channelId);
      channel.messages = messages;
    }
  },
  actions: {
    setActiveChannel({ commit, dispatch }, channel) {
      console.log('boom');
      commit('setActiveChannel', channel);
      dispatch('initChannel', channel.id);
    },
    sendMessage({ state }, message) {
      state.chatApi.publish(
        {
          channel: state.activeChannel.id,
          message: {
            text: message 
          },
          meta: {
            senderUuid: state.activeUser.uuid
          }
        }
      );
    },
    async initChannel({ state, commit }, channelId) {
      const { messages } = await state.chatApi.history({
        channel: channelId,
        includeMeta: true,
        count: 100
      });
      commit('setChannelMessages', {
        channelId,
        messages: messages.filter(({ meta }) => meta).map(({ timetoken, entry, meta }) => {
          return {
            id: timetoken,
            text: entry.text,
            from: meta.senderUuid
          }
        }) 
      });
      console.log(messages);
    },
    loadChannels({ state, dispatch, commit }) {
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
          dispatch('setActiveChannel', newChannels[0]);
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
    async loginActiveUser({ state, dispatch }, { name }) {
      await state.chatApi.objects.setUUIDMetadata({
        data: {
          name
        }
      });
      dispatch('initActiveUser');
    },
    async initActiveUser({ state, commit, dispatch }) {
      try {
        const { data } = await state.chatApi.objects.getUUIDMetadata();
        // commit('setLoginRequired', false);
        commit('setActiveUser', {
          uuid: data.id,
          name: data.name,
          active: false
        })
      } catch({ status }) {
        if(status.statusCode === 404) {
          // commit('setLoginRequired', true);
          dispatch('loginActiveUser');
        }
      }
    },
    async initUsers({ state, commit }) {
      const { data } = await state.chatApi.objects.getAllUUIDMetadata();
      const users = {};
      data.forEach(({ id: uuid }) => {
        users[uuid] = {
          uuid,
          active: false
        }
      });
      commit('setUsers', users);
      const { channels } = await state.chatApi.hereNow({
        channelGroups: [state.channelGroup],
        includeUUIDs: true
      });
      channels[Object.keys(channels)[0]].occupants.forEach(({ uuid }) => {
        commit('setUserActive', uuid);
      })
    },
    initChatListeners({ commit, dispatch, getters, state }) {
      state.chatApi.addListener({
        message: function(message) {
          console.log('message', message);
          const channel = getters.channelById(message.channel);
          channel.messages = [...channel.messages, {
            id: message.timetoken,
            text: message.message.text,
            from: message.publisher
          }]
        },
        presence: function(presence) {
          console.log('presence', presence);

          switch(presence.action) {
            case 'join':
              commit('addUser', { uuid: presence.uuid });
              commit('setUserActive', presence.uuid);
              break;
            case 'timeout':
              commit('setUserInactive', presence.uuid);
          }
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
