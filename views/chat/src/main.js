import 'core-js/stable';
import 'regenerator-runtime/runtime';
import cssVars from 'css-vars-ponyfill';
import Vue from 'vue';
import Notifications from 'vue-notification';
import VueNativeSock from 'vue-native-websocket';
import { library } from '@fortawesome/fontawesome-svg-core';

import {
  faAngleLeft,
  faPaperPlane,
  faSmile, 
  faSpinner,
  faPaperclip,
  faTimes,
  faTimesCircle,
  faTrash,
  faComments,
  faCheck,
  faCertificate,
  faExclamationCircle,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import linkify from 'vue-linkify';
import VModal from 'vue-js-modal';

import App from './App';
import store from './store';

cssVars();
Vue.config.productionTip = false;

library.add(faAngleLeft);
library.add(faSpinner);
library.add(faPaperPlane);
library.add(faSmile);
library.add(faPaperclip);
library.add(faTimes);
library.add(faTimesCircle);
library.add(faTrash);
library.add(faComments);
library.add(faCheck);
library.add(faCertificate);
library.add(faExclamationCircle);
library.add(faCheckCircle);
Vue.component('fa-icon', FontAwesomeIcon);

Vue.use(VModal);

Vue.directive('linkified', linkify);

Vue.use(Notifications)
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
