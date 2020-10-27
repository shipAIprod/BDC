<template>
  <section id="chat">
    <section class="sidebar">
      <Channels />
    </section>
    <section class="messenger">
      <Messenger />
    </section>
  </section>
</template>

<script>
import Channels from '@/components/Channels.vue';
import Messenger from '@/components/Messenger.vue';

export default {
  name: 'Chat',
  components: {
    Channels,
    Messenger
  }
}
</script>

<style scoped lang="scss">
#chat {
  width: 100%;
  height: 100%;
  min-width: 768px;
}

.sidebar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 250px;
  background: #ddd;
}

.messenger {
  position: absolute;
  left: 250px;
  top: 0;
  bottom: 0;
  right: 0;
}
</style>
