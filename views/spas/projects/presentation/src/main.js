import Vue from 'vue';
import App from './App.vue';
import notifications from 'vue-notification';
import VueNativeSock from 'vue-native-websocket';
import store from './store';
import cssVars from 'css-vars-ponyfill';
import * as Sentry from '@sentry/vue';
import { Integrations } from '@sentry/tracing';

import { library } from '@fortawesome/fontawesome-svg-core';
import { faListUl, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

process.env.VUE_APP_ENVIRONMENT !== 'local' && Sentry.init({
  Vue,
  dsn: 'https://850e9d0d7469411e9a1360958711fbba@sentry.io/1788533',
  autoSessionTracking: true,
  environment: process.env.VUE_APP_ENVIRONMENT,
  integrations: [
    new Integrations.BrowserTracing()
  ]
});

library.add(faListUl);
library.add(faTrash);
Vue.component('fa-icon', FontAwesomeIcon);

cssVars();
Vue.config.productionTip = false;

Vue.use(notifications);
Vue.use(VueNativeSock, process.env.VUE_APP_AWS_WEBSOCKET_URL, {
  store,
  format: 'json',
  reconnection: true,
  reconnectionDelay: 2000
});

new Vue({
  store,
  render: h => h(App)
}).$mount('#app');
