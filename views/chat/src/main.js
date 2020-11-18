import 'core-js/stable';
import 'regenerator-runtime/runtime';
import cssVars from 'css-vars-ponyfill';
import Vue from 'vue';
import Notifications from 'vue-notification';
import VueNativeSock from 'vue-native-websocket';
import { library } from '@fortawesome/fontawesome-svg-core';

import { faAngleLeft, faPaperPlane, faSmile, faSpinner, faPaperclip, faTimesCircle, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import linkify from 'vue-linkify';
import VueConfirmDialog from 'vue-confirm-dialog'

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
library.add(faTrash);
Vue.component('fa-icon', FontAwesomeIcon);

Vue.use(VueConfirmDialog)
Vue.component('vue-confirm-dialog', VueConfirmDialog.default)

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
