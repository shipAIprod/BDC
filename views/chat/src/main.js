import 'core-js/stable';
import 'regenerator-runtime/runtime';
import cssVars from 'css-vars-ponyfill';
import Vue from 'vue';
import VueChatScroll from 'vue-chat-scroll';

import App from './App.vue';
import router from './router';
import store from './store';

cssVars();
Vue.config.productionTip = false;

Vue.use(VueChatScroll);
Vue.use(require('vue-moment'));

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')
