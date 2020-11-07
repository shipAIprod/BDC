<template>
  <section>
    <h5>Channels</h5>
  
    <Notification 
      v-if="groupChannels && groupChannels.length === 0"
      message="Loading Channels..."
      :icon="['fas', 'spinner']" 
      type="info"
    />

    <ChannelRow
      v-for="channel in groupChannels" :key="channel.id"
      :channel-id="channel.id"
      :name="channel.name"
      :active="true"
      :notification-count="channel.notificationCount"
    />
  </section>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

  import Notification from '@/components/Notification';
import ChannelRow from '@/components/ChannelRow';

export default {
  name: 'Groups',
  components: {
    Notification,
    ChannelRow
  },
  computed: {
    ...mapGetters([
      'groupChannels'
    ]),
    ...mapState([
      'channelGroup',
      'channelGroupConnected',
      'channelGroupLoaded'
    ])
  }
}
</script>

<style scoped lang="scss">
h5 {
  margin: 0 0 6px;
  font-size: 13.6px;
  color: rgba(47,49,56,0.6);
}
</style>
