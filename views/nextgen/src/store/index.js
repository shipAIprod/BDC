import Vue from 'vue';
import Vuex from 'vuex';
import socket from './socket';
import poll from './poll';
import voter from './voter';

Vue.use(Vuex);

console.log('poll', poll);
export default new Vuex.Store({
  state: {
    cdnOrigin: window.cdnOrigin
  },
  modules: {
    socket,
    poll,
    voter
  }
});
