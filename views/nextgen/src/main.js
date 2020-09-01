import Vue from 'vue';
import App from './App.vue';
import store from './store';
import Storage from 'vue-web-storage';  

Vue.config.productionTip = false;
Vue.use(Storage);

new Vue({
  store,
  render: h => h(App)
}).$mount('#app')
