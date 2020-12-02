import Vue from 'vue';
import Vuex from 'vuex';

import user from '../../../common/store/user';
import poll from '../../../common/store/poll';
import pageSettings from '../../../common/store/pageSettings';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {},
  modules: {
    user,
    poll,
    pageSettings
  }
});
