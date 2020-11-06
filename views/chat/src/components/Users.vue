<template>
  <section>
    <h5>All Users</h5>

    <div v-for="user in activeUsers" :key="user.uuid">
      {{user.channelId}}
      <ChannelRow
        :channel-id="user.channelId"
        :name="user.name"
        :notification-count="(channelById(user.channelId) || {}).notificationCount"
        :active="user.active"
        :show-status="true"
        :you="activeUser.uuid === user.uuid"
      />
    </div>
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
      'activeUsers',
      'channelById'
    ]),
    ...mapState([
      'activeUser',
      'channels'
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
