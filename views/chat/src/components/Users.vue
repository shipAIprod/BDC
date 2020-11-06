<template>
  <section>
    <h5 v-if="recentUsers">Direct Messages</h5>

    <ChannelRow
      v-for="user in recentUsers" :key="`r${user.uuid}`"
      :channel-id="user.channel.id"
      :name="user.channel.name"
      :notification-count="user.channel.notificationCount"
      :you="activeUser.uuid === user.uuid"
    />

    <h5>Online Users</h5>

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
import { mapGetters, mapState } from 'vuex';

import ChannelRow from '@/components/ChannelRow';

export default {
  name: 'Users',
  components: {
    ChannelRow
  },
  computed: {
    ...mapGetters([
      'recentUsers',
      'activeUsers'
    ]),
    ...mapState([
      'channels',
      'activeUser'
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
