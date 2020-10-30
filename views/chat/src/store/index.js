import Vue from 'vue';
import Vuex from 'vuex';
import PubNub from 'pubnub';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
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
    groupChannels(state) {
      return state.channels.filter((channel) => channel.type === 'group');
    },
    activeUsers(state) {
      const activeUsers = {};
      for(let key in state.users) {
        if(state.users[key].active) {
          activeUsers[key] = state.users[key];
        }
      }
      return activeUsers;
    },
    directChannelId: (state) => (channelId) => {
      return [state.activeUser.uuid, channelId].sort().join('_');
    },
    channelById: (state) => (channelId) => {
      return state.channels.find(({ id }) => id === channelId);
    }
  },
  mutations: {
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
    addChannel(state, channel) {
      state.channels.push(channel);
    },
    setUserChannelById(state, { uuid, channel} ) {
      state.users[uuid].channel = channel;
    },
    setActiveChannel(state, channel) {
      state.activeChannel = channel;
    },
    setChannelMessages(state, { channelId, messages }) {
      const channel = state.channels.find(({ id }) => id === channelId);
      channel.messages = messages;
      channel.init = true;
    }
  },
  actions: {
    setActiveChannelById({ dispatch, getters }, channelId) {
      dispatch('setActiveChannel', getters.channelById(channelId));
    },
    setActiveChannel({ commit, dispatch }, channel) {
      commit('setActiveChannel', channel);
      !channel.init && dispatch('initChannel', channel.id);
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
    addChannel({ state, commit }, channel) {
      state.chatApi.subscribe({
        channels: [channel.id]
      });
      commit('addChannel', channel);
    },
    async initChannels({ state, commit, dispatch }, channelGroup) {
      state.chatApi.channelGroups.listChannels(
        {
          channelGroup
        },
        (status, response) => {
          if (status.error) {
            console.log('x', status);
            return;
          }

          const channels = response.channels            
            .map(
              (channel) => {
                return {
                  id: channel,
                  name: channel, // TODO replace with channel meta 'name'
                  messages: [],
                  init: false,
                  type: 'group'
                }
              }
            );
          
          channels.forEach((channel) => {
            dispatch('addChannel', channel)
          });
          dispatch('setActiveChannel', channels[0]);
        }
      );
      commit('setChannelGroup', channelGroup);
    },
    async loginActiveUser({ state, dispatch }) {
      await state.chatApi.objects.setUUIDMetadata({
        data: {
          name: state.uuid
        }
      });
      dispatch('initActiveUser');
    },
    async initActiveUser({ state, commit, dispatch }) {
      try {
        const { data } = await state.chatApi.objects.getUUIDMetadata();
        commit('addUser', { uuid: data.id });
        commit('setActiveUser', {
          uuid: data.id,
          active: false
        });
      } catch({ status }) {
        if(status.statusCode === 404) {
          dispatch('loginActiveUser');
        }
      }
    },
    initUserChannel({ commit, getters, dispatch }, user) {
      commit('setUserActive', user.uuid);
      const channel = {
        type: 'direct',
        id: getters.directChannelId(user.uuid),
        name: user.name
      }
      dispatch('addChannel', channel);
      commit('setUserChannelById', { uuid: user.uuid, channel });
    },
    async initUsers({ state, commit, dispatch }) {
      const { data } = await state.chatApi.objects.getAllUUIDMetadata();
      const users = {};
      data.forEach(({ id: uuid }) => {
        users[uuid] = {
          uuid,
          name: uuid,
          active: false
        }
      });
      commit('setUsers', users);
      const { channels } = await state.chatApi.hereNow({
        channelGroups: [state.channelGroup],
        includeUUIDs: true
      });
      channels[Object.keys(channels)[0]].occupants.forEach(({ uuid }) => {
        dispatch('initUserChannel', state.users[uuid]);

        // commit('setUserActive', uuid);
        // const channel = {
        //   type: 'direct',
        //   id: getters.directChannelId(uuid),
        //   name: uuid // TODO replace with user meta 'name'
        // }
        // dispatch('addChannel', channel);
      })
    },
    initChatListeners({ commit, getters, state }) {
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

          // switch(status.category) {
          //   case 'PNNetworkIssuesCategory':
          //     console.error('network problem');
          //     break;
          //   default:
          //     switch(status.operation) {
          //       case 'PNSubscribeOperation':
          //         commit('setChannelGroupConnected', !status.error);
          //         commit('setChannelGroupLoaded', true);
          //         if(!status.error) {
          //           dispatch('loadChannels');
          //         }
          //     }
          // }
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
