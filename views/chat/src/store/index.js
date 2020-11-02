import Vue from 'vue';
import Vuex from 'vuex';
import PubNub from 'pubnub';
import axios from 'axios';

import User from '@/classes/User';
import Channel from '@/classes/Channel';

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
    users: [],
    typingInterval: undefined,
    typingAfkIntervals: {},
    ballotWSConnected: false
  },
  getters: {
    groupChannels(state) {
      return state.channels.filter((channel) => channel.type === 'group').sort((a, b) => {
        if(a.name > b.name) {
          return 1;
        }
        if(a.name < b.name) {
          return -1;  
        }
        return 0;
      });
    },
    activeUsers(state) {
      return state.users.filter(({ active }) => active).sort((a, b) => {
        if(a.name > b.name) {
          return 1;
        }
        if(a.name < b.name) {
          return -1;  
        }
        return 0;
      });
    },
    directChannelId: (state) => (channelId) => {
      return [state.activeUser.uuid, channelId].sort().join('_');
    },
    userById: (state) => (userUuid) => {
      return state.users.find(({ uuid }) => uuid === userUuid);
    },
    channelById: (state) => (channelId) => {
      return state.channels.find(({ id }) => id === channelId);
    }
  },
  mutations: {
    SOCKET_ONOPEN (state) {
      console.log('wss open');
      state.ballotWSConnected = true;
    },
    SOCKET_ONCLOSE (state)  {
      console.log('wss close');
      state.ballotWSConnected = false;
    },
    SOCKET_ONERROR (state, event)  {
      console.error('WSS error', event);
    },
    SOCKET_RECONNECT(state, event) {
      console.log('WSS reconnect', event);
    },
    setUuid(state, userUuid) {
      state.userUuid = userUuid;
      localStorage.userUuid = userUuid;
    },
    setActiveUser(state, user) {
      state.activeUser = user;
    },
    setUsers(state, users) {
      state.users = users;
    },
    addUser(state, { uuid, name }) {
      const user = state.users.find((user) => user.uuid === uuid);
      !user && state.users.push(new User({
        uuid,
        name
      }));
    },
    setUserActive(state, uuid) {
      const user = state.users.find((user) => user.uuid === uuid);
      if(user) {
        user.active = true;
      }
    },
    setUserInactive(state, uuid) {
      const user = state.users.find((user) => user.uuid === uuid);
      if(user) {
        user.active = false;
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
    removeChannel(state, channelId) {
      const index = state.channels.findIndex(({ id }) => id === channelId);
      index !== -1 && state.channels.splice(index, 1);
    },
    setUserChannelById(state, { uuid, channel} ) {
      const user = state.users.find((user) => user.uuid === uuid);
      user.channel = channel;
    },
    setActiveChannel(state, channel) {
      state.activeChannel = channel;
      state.activeChannel.notificationCount = 0;
    },
    setChannelMessages(state, { channelId, messages }) {
      const channel = state.channels.find(({ id }) => id === channelId);
      channel.messages = messages;
      channel.init = true;
    },
    startTyping(state, func) {
      func();
      state.typingInterval = setInterval(func, 5000);
    },
    stopTyping(state) {
      clearInterval(state.typingInterval);
      state.typingInterval = undefined;
    },
    addTypingUserToChannel(state, { channelId, user }) {
      const channel = state.channels.find(({ id }) => id === channelId);
      !channel.typingUsers.some(({ uuid }) => uuid === user.uuid) && channel.typingUsers.push(user);
    },
    removeTypingUserFromChannel(state, { channelId, user }) {
      const channel = state.channels.find(({ id }) => id === channelId);
      const userIndex = channel.typingUsers.findIndex(({ uuid }) => uuid === user.uuid);
      userIndex !== -1 && channel.typingUsers.splice(userIndex, 1);
    }
  },
  actions: {
    chatChannel({ dispatch }, data) {
      switch(data.action) {
        case 'chatChannel':
          switch(data.payload.action) {
            case 'removed':
              dispatch('removeChannel', data.payload.channelId);
              break;
            case 'added':
              dispatch('addChannel', new Channel({
                id: data.payload.channelId,
                name: data.payload.name,
                description: data.payload.description,
                type: 'group'
              }));
          }
          break;
      }
    },
    chatChannelUser(obj, data) {
      console.log('chatChannelUser', data);
    },
    startTyping({ state, commit }) {
      !state.typingInterval && commit('startTyping', () => {
        state.chatApi.signal({
          message: 'typing_on',
          channel: state.activeChannel.id
        });
      });
    },
    stopTyping({ state, commit }) {
      if(state.typingInterval) {
        state.chatApi.signal({
          message: 'typing_off',
          channel: state.activeChannel.id
        });
        commit('stopTyping');
      }
    },
    setActiveChannelById({ dispatch, getters }, channelId) {
      dispatch('setActiveChannel', getters.channelById(channelId));
    },
    setActiveChannel({ commit, dispatch }, channel) {
      commit('setActiveChannel', channel);
      !channel.init && dispatch('initChannelMessages', channel.id);
    },
    setChannelGroup({ commit }, channelGroup) {
      commit('setChannelGroup', channelGroup);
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
    async initChannelMessages({ state, commit, getters }, channelId) {
      const { messages } = await state.chatApi.history({
        channel: channelId,
        includeMeta: true,
        stringifiedTimeToken: true,
        count: 100
      });
      commit('setChannelMessages', {
        channelId,
        messages: messages.filter(({ meta }) => meta).map(({ timetoken, entry, meta }) => {
          return {
            id: timetoken,
            text: entry.text,
            sender: getters.userById(meta.senderUuid) || { 
              uuid: meta.senderUuid,
              name: '?'
            }
          }
        }) 
      });
    },
    addChannel({ state, commit }, channel) {
      state.chatApi.subscribe({
        channels: [channel.id],
        withPresence: true
      });
      commit('addChannel', channel);
    },
    removeChannel({ state, commit, dispatch, getters }, channelId) {
      state.chatApi.unsubscribe({ 
        channels: [channelId],
        withPresence: true
      });
      commit('removeChannel', channelId);
      channelId === state.activeChannel.id && dispatch('setActiveChannel', getters.groupChannels[0]);
    },
    async initChannels({ state, dispatch }) {
      try {
        const { data: channels } = await axios.get(`${process.env.VUE_APP_AWS_SERVERLESS_URL}/api/user/${state.channelGroup}/chat/channels`);
        channels.forEach(({ id, name, description }, i) => {
          const channel = new Channel({
            id,
            name,
            description,
            type: 'group'
          });
          dispatch('addChannel', channel);
          i === 0 && dispatch('setActiveChannel', channel);
        });
      } catch(e) {
        console.error(e);
      }
    },
    async loginUser({ state, commit, dispatch }, { name }) {
      const { data } = await axios.post(`${process.env.VUE_APP_AWS_SERVERLESS_URL}/api/user/${state.channelGroup}/chat/guest`, {
        name
      });
      console.log('uuid', data.uuid);
      commit('setUuid', data.uuid);
      dispatch('initChat');
    },
    async initActiveUser({ getters, state, dispatch, commit }) {
      console.log('initActiveUser', state.uuid, getters.userById(state.uuid));
      commit('setActiveUser', getters.userById(state.uuid));
      dispatch('initUserChannel', getters.userById(state.uuid));
    },
    // async loginActiveUser({ state, dispatch }) {
    //   await state.chatApi.objects.setUUIDMetadata({
    //     data: {
    //       name: state.uuid
    //     }
    //   });
    //   await dispatch('initActiveUser');
    // },
    // async initActiveUser({ state, getters, commit, dispatch }) {
    //   try {
    //     const { data } = await state.chatApi.objects.getUUIDMetadata();
    //     commit('addUser', new User({ uuid: data.id }));
    //     commit('setActiveUser', getters.userById(data.id));
    //     commit('setUserChannelById', { uuid: data.id, channel: new Channel({
    //       id: getters.directChannelId(data.id),
    //       name: data.id,
    //       type: 'direct',
    //     }) });
    //   } catch({ status }) {
    //     if(status.statusCode === 404) {
    //       await dispatch('loginActiveUser');
    //     }
    //   }
    // },
    initUserChannel({ commit, getters, dispatch }, user) {
      commit('setUserActive', user.uuid);
      const channel = new Channel({
        id: getters.directChannelId(user.uuid),
        name: user.name,
        type: 'direct',
      });
      dispatch('addChannel', channel);
      commit('setUserChannelById', { uuid: user.uuid, channel });
    },
    async loadUsers({ commit, state }) {
      const { data: users } = await axios.get(`${process.env.VUE_APP_AWS_SERVERLESS_URL}/api/user/${state.channelGroup}/chat/guests`);
      console.log('users', users);
      commit('setUsers', users.map(({ id: uuid, name }) => {
        return new User({
          uuid,
          name
        });
      }));
    },
    async initUsers({ state, getters, dispatch }) {
      const { channels } = await state.chatApi.hereNow({
        channelGroups: [state.channelGroup],
        includeUUIDs: true
      });
      channels[Object.keys(channels)[0]].occupants.forEach(({ uuid }) => {
        dispatch('initUserChannel', getters.userById(uuid));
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
            sender: getters.userById(message.publisher) || { 
              uuid: message.publisher,
              name: '?'
            }
          }]
          if(channel.id !== state.activeChannel.id) {
            channel.notificationCount++;
          }
        },
        presence: function(e) {
          console.log('presence', e);
          switch(e.action) {
            case 'join':
              commit('addUser', { 
                uuid: e.uuid
              });
              dispatch('initUserChannel', getters.userById(e.uuid));  
              break;
            case 'leave':
            case 'timeout':
              commit('setUserInactive', e.uuid);
          }
        },
        signal: function (e) {
          console.log('signal', e);
          const afkId = `${e.channel}_${e.publisher}`;
          
          switch(e.message) {
            case 'typing_on':
              commit('addTypingUserToChannel', { 
                channelId: e.channel,
                user: getters.userById(e.publisher)
              })
              clearTimeout(state.typingAfkIntervals[afkId]);
              state.typingAfkIntervals[afkId] = setTimeout(() => {
                commit('removeTypingUserFromChannel', {
                  channelId: e.channel,
                  user: getters.userById(e.publisher)
                })
              }, 10000);
              break;
            case 'typing_off':
              commit('removeTypingUserFromChannel', {
                channelId: e.channel,
                user: getters.userById(e.publisher)
              })
              break;
          }
        },
        objects: (o) => {
          console.log('objects', o);
        },
        status: (status) => {
          console.log('status', status);
        }
      });
    },
    initChatApi({ state, commit }) {
      commit('setChatApi', new PubNub({
        publishKey: process.env.VUE_APP_PUBNUB_PUBLISH_KEY,
        subscribeKey: process.env.VUE_APP_PUBNUB_SUBSCRIBE_KEY,
        uuid: state.uuid
      }));
    },
    async initChat({ dispatch }) {
      await dispatch('loadUsers');
      dispatch('initChatApi');
      await dispatch('initActiveUser');
      dispatch('initChatListeners');
      dispatch('initUsers');
      dispatch('initChannels');
    },
  },
  modules: {
  }
})
