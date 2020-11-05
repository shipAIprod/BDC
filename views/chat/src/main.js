import 'core-js/stable';
import 'regenerator-runtime/runtime';
import cssVars from 'css-vars-ponyfill';
import Vue from 'vue';
import VueChatScroll from 'vue-chat-scroll';
import VueNativeSock from 'vue-native-websocket';
import { library } from '@fortawesome/fontawesome-svg-core';
import { faUserSecret, faAngleLeft } from '@fortawesome/free-solid-svg-icons';
// import { faUserSecret, faAngleLeft } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

import App from './App';
import store from './store';

cssVars();
Vue.config.productionTip = false;

library.add(faUserSecret, faAngleLeft);
Vue.component('fa-icon', FontAwesomeIcon);

Vue.use(VueChatScroll);
Vue.use(require('vue-moment'));
Vue.use(VueNativeSock, process.env.VUE_APP_AWS_WEBSOCKET_URL, {
  store,
  format: 'json',
  reconnection: true,
  reconnectionDelay: 2000
});

new Vue({
  store,
  render: h => h(App)
}).$mount('#app')
