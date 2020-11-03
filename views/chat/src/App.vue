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
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&display=swap');

html,
body {
  height: 100%;
  width: 100%;
  margin: 0;
}

#app {
  font-family: Poppins, Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: rgb(47, 49, 56);
  height: 100%;
  width: 100%;
}
</style>
