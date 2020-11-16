import 'core-js/stable';
import 'regenerator-runtime/runtime';
import cssVars from 'css-vars-ponyfill';
import Vue from 'vue';
import VueNoty from 'vuejs-noty';
import VueNativeSock from 'vue-native-websocket';
import { library } from '@fortawesome/fontawesome-svg-core';
import { faAngleLeft, faPaperPlane, faSmile, faSpinner, faPaperclip, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import linkify from 'vue-linkify';

import App from './App';
import store from './store';

cssVars();
Vue.config.productionTip = false;

library.add(faAngleLeft);
library.add(faSpinner);
library.add(faPaperPlane);
library.add(faSmile);
library.add(faPaperclip);
library.add(faTimesCircle);
Vue.component('fa-icon', FontAwesomeIcon);

Vue.directive('linkified', linkify);

Vue.use(VueNoty, {
  timeout: 500000,
  layout: 'topRight'
});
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
