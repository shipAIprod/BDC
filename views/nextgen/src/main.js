import Vue from 'vue';
import App from './App.vue';
import store from './store';
import Storage from 'vue-web-storage';  
import { VueReCaptcha } from 'vue-recaptcha-v3';

Vue.config.productionTip = false;
Vue.use(Storage);
Vue.use(VueReCaptcha, { siteKey: process.env.GRECAPTCHA_CLIENT_KEY })

new Vue({
  store,
  render: h => h(App)
}).$mount('#app');
