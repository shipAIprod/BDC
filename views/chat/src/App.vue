<template>
  <div id="app">
    <Chat />
  </div>
</template>

<script>
import Chat from '@/components/Chat';

export default {
  name: 'App',
  components: {
    Chat
  }
}
</script>

<style lang="scss">
@import '~vuejs-noty/dist/vuejs-noty.css';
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
  overflow: hidden;
  scrollbar-color: rgba(47, 49, 56, 0.6) rgba(0,0,0,0);
}

::-webkit-scrollbar {
  width: 14px;
}

::-webkit-scrollbar-track {
  border-radius: 7px;
  background: rgba(255,255,255,0);
}

::-webkit-scrollbar-thumb {
  border-radius: 7px;
  background: rgba(47, 49, 56, 0.6);
  border: 3px solid #fff;
}

::-webkit-scrollbar-button {
  display: none;
}

a {
  color: #31a0e8;
  transition: opacity 250ms ease-out;

  &:hover {
    opacity: 0.7;
  } 
}

.noty_bar {
  border: 0 !important;
  border-radius: 5px !important;
  box-shadow: 0 4px 16px rgba(60, 40, 40, 0.12) !important;
}

.noty_body {
  font-family: Poppins, Avenir, Helvetica, Arial, sans-serif !important;
  font-weight: 400 !important;
  font-size: 13.6px !important;
  line-height: 1.1 !important;
  padding: 16px !important;
}
</style>
