<template>
  <section>
    <h5>Groups</h5>

    <Notification 
      v-if="channelGroup && channelGroupLoaded && !channelGroupConnected"
      message="Unable to connect to channel group"
      type="error"
    />

    <ChannelRow
      v-for="channel in channels" :key="channel.id"
      :channel-id="channel.id"
      :name="channel.name"
    />
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

import Notification from '@/components/Notification.vue';
import ChannelRow from '@/components/ChannelRow.vue';

export default {
  name: 'Channels',
  components: {
    Notification,
    ChannelRow
  },
  computed: {
    ...mapState([
      'channelGroup',
      'channelGroupConnected',
      'channelGroupLoaded',
      'activeChannel',
      'channels'
    ])
  },
  methods: {
    ...mapActions([
      'setActiveChannel'
    ])
  }
}
</script>

<style scoped lang="scss">
h5 {
  margin: 0 0 10px;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  padding: 10px;
  cursor: pointer;

  &.selected {
    background: #fff;
    cursor: default;
  }
}
</style>
