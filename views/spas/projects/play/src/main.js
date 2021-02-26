import Vue from 'vue';
import App from './App.vue';
import store from './store';
import Notifications from 'vue-notification';
import Storage from 'vue-web-storage';
import VueNativeSock from 'vue-native-websocket';
import * as Sentry from '@sentry/vue';
import { Integrations } from '@sentry/tracing';
// import { VueReCaptcha } from 'vue-recaptcha-v3';
import 'core-js/stable';
import 'regenerator-runtime/runtime';
import cssVars from 'css-vars-ponyfill';
import { library } from '@fortawesome/fontawesome-svg-core';
import {
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
cssVars();

process.env.VUE_APP_ENVIRONMENT !== 'local' && Sentry.init({
  Vue,
  dsn: 'https://850e9d0d7469411e9a1360958711fbba@sentry.io/1788533',
  autoSessionTracking: true,
  environment: process.env.VUE_APP_ENVIRONMENT,
  integrations: [
    new Integrations.BrowserTracing()
  ]
});

Vue.config.productionTip = false;

library.add(faSpinner);
Vue.component('fa-icon', FontAwesomeIcon);

Vue.use(Storage);
Vue.use(VueNativeSock, process.env.VUE_APP_AWS_WEBSOCKET_URL, {
  store,
  format: 'json',
  reconnection: true,
  reconnectionDelay: 2000
});
Vue.use(Notifications);
// Vue.use(VueReCaptcha, {
//   siteKey: process.env.VUE_APP_GRECAPTCHA_CLIENT_KEY
// });

new Vue({
  store,
  render: h => h(App)
}).$mount('#app');
