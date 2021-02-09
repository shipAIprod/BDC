<template>
  <section>
    <h5 :style="{ color: visualSettings.sidebarHeadingLabelColor }">{{visualSettings.directChannelLabel}}</h5>

    <Notification
      v-if="!activeUsers.length && !recentUsers.length"
      message="Loading Users..."
      :icon="['fas', 'spinner']"
      type="info"
    />

    <ChannelRow
      v-for="user in recentUsers" :key="user.uuid"
      :channel-id="user.channelId"
      :name="user.name"
      :image="user.avatar"
      :notification-count="(channelById(user.channelId) || {}).notificationCount"
      :active="user.active"
      :sponsor="user.sponsor"
      :enabled="visualSettings.userDirectMessaging"
      :show-status="true"
      :you="activeUser && activeUser.uuid === user.uuid"
    />

    <hr v-if="recentUsers.length" />

    <ChannelRow
      v-for="user in activeUsers" :key="user.uuid"
      :channel-id="user.channelId"
      :name="user.name"
      :image="user.avatar"
      :notification-count="(channelById(user.channelId) || {}).notificationCount"
      :active="user.active"
      :sponsor="user.sponsor"
      :enabled="visualSettings.userDirectMessaging"
      :show-status="true"
      :you="activeUser && activeUser.uuid === user.uuid"
    />
  </section>
</template>

<script>
import { mapGetters, mapMutations, mapState } from 'vuex';

import Notification from '@/components/Notification';
import ChannelRow from '@/components/ChannelRow';

export default {
  name: 'Users',
  components: {
    Notification,
    ChannelRow
  },
  data() {
    return {
      userSortTimeout: undefined
    }
  },
  computed: {
    sortDelay() {
      const MIN = 1000;
      const delay = 1000 * (1 - this.activeUsers.length * 5);
      return MIN > delay ? MIN : delay;
    },
    ...mapGetters([
      'channelById',
      'visualSettings'
    ]),
    ...mapState([
      'activeUser',
      'activeUsers',
      'recentUsers'
    ])
  },
  methods: {
    ...mapMutations([
      'sortUsers'
    ]),
    sortInterval() {
      this.sortUsers();
      this.userSortTimeout = setTimeout(this.sortUsers, 5000);
    }
  },
  created() {
    this.sortUsers();
    this.sortInterval();
  },
  destroy() {
    clearTimeout(this.userSortTimeout);
  }
}
</script>

<style scoped lang="scss">
section {
  margin: 0 0 20px;
}

h5 {
  margin: 0 0 6px 0;
  font-size: 13.6px;
  line-height: 1.1;
  color: rgba(47,49,56,0.6);
}

hr {
  margin: 10px 0;
  border: 0;
  height: 1px;
  background: rgba(47,49,56,0.1);
}

.you {
  opacity: 0.6;
  padding: 0 0 0 8px;
}
</style>
