<template>
  <div id="app">
    <Admin v-if="adminTools" />
    <router-view />
  </div>
</template>

<script>
import { mapState } from 'vuex';

import Admin from '@/components/Admin.vue';

export default {
  name: 'App',
  components: {
    Admin
  },
  computed: {
    ...mapState([
      'adminTools'
    ])
  }
}
</script>

<style lang="scss">
html,
body {
  height: 100%;
  width: 100%;
  margin: 0;
}

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  height: 100%;
  width: 100%;
}
</style>
