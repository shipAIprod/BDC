import Vue from 'vue';
import App from './App.vue';
import notifications from 'vue-notification';
import VueNativeSock from 'vue-native-websocket';
import store from './store';
import cssVars from 'css-vars-ponyfill';
cssVars();

Vue.config.productionTip = false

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
