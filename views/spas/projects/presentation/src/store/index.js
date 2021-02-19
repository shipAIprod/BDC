import Vue from 'vue';
import Vuex from 'vuex';

import socket from '../../../common/store/socket';
import user from '../../../common/store/user';
import poll from '../../../common/store/poll';
import pageSettings from '../../../common/store/pageSettings';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {},
  modules: {
    socket,
    user,
    poll,
    pageSettings
  }
});
