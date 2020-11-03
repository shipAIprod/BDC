<template>
  <section>
    <h5>Direct Messages</h5>
    {{activeUsers}}
    <ChannelRow
      v-for="user in activeUsers" :key="user.uuid"
      :channel-id="user.channel.id"
      :name="user.channel.name"
      :notification-count="user.channel.notificationCount"
      :you="activeUser.uuid === user.uuid"
    />
  </section>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';

import ChannelRow from '@/components/ChannelRow.vue';

export default {
  name: 'Channels',
  components: {
    ChannelRow
  },
  computed: {
    ...mapGetters([
      'activeUsers'
    ]),
    ...mapState([
      'channels',
      'activeUser'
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
section {
  margin: 0 0 20px;
}

h5 {
  margin: 20px 0 6px 0;
  font-size: 13.6px;
  color: rgba(47,49,56,0.6);
}

.you {
  opacity: 0.6;
  padding: 0 0 0 8px;
}
</style>
