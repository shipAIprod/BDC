<template>
  <section id="chat">
    <section class="sidebar">
      <Channels />
    </section>
    <section class="messenger">
      <Messenger v-if="activeChannel" />
    </section>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

import Channels from '@/components/Channels.vue';
import Messenger from '@/components/Messenger.vue';

export default {
  name: 'Chat',
  props: [
    'uuid',
    'group'
  ],
  components: {
    Channels,
    Messenger
  },
  computed: {
    ...mapState([
      'activeChannel'
    ])
  },
  methods: {
    ...mapActions([
      'initCommunicationApi',
      'initCommunicationListeners',
      'initChannels'
    ])
  },
  mounted() {
    if(this.uuid && this.group) {
      this.initCommunicationApi(this.uuid);
      this.initCommunicationListeners();
      this.initChannels(this.group);
    }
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
