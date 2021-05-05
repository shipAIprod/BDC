<template>
  <section>
    <h5 :style="{ color: visualSettings.sidebarHeadingLabelColor }">
      {{visualSettings.directChannelLabel}}
      <span tabindex="0">
        <input 
          type="text"
          ref="searchInput"
        />
        <fa-icon 
          :icon="['fas', 'search']" 
          size="2x"
        />
      </span>
    </h5>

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

    <virtual-list
      class="list"
      :data-key="'uuid'"
      :data-sources="activeUsers"
      :data-component="channelRowVirtualItem"
      :estimate-size="39"
      :keeps="25"
    />
  </section>
</template>

<script>
import { mapGetters, mapMutations, mapState } from 'vuex';
import VirtualList from 'vue-virtual-scroll-list';

import Notification from '@/components/Notification';
import ChannelRow from '@/components/ChannelRow';
import ChannelRowVirtualItem from '@/components/ChannelRowVirtualItem';

export default {
  name: 'Users',
  components: {
    Notification,
    ChannelRow,
    'virtual-list': VirtualList
  },
  data() {
    return {
      channelRowVirtualItem: ChannelRowVirtualItem,
      userSortTimeout: undefined
    }
  },
  computed: {
    ...mapGetters([
      'channelById',
      'visualSettings'
    ]),
    ...mapState([
      'users',
      'activeUser',
      'activeUsers',
      'recentUsers'
    ])
  },
  methods: {
    ...mapMutations([
      'sortUsers'
    ]),
    updateSort() {
      this.sortUsers();
      const delay = this.users.length;
      this.userSortTimeout = setTimeout(this.updateSort, delay < 2500 ? 2500 : delay);
    }
  },
  created() {
    this.updateSort();
  },
  destroy() {
    clearTimeout(this.userSortTimeout);
  }
}
</script>

<style scoped lang="scss">
section {
  position: absolute;
  display: flex;
  flex-flow: column;
  align-items: stretch;
  height: 100%;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;

  > * {
    flex: 0 1 auto;
  }

  .list {
    flex: 1 1 auto;
    overflow-y: auto;
  }
}

h5 {
  position: relative;
  margin: 0 0 6px 0;
  font-size: 13.6px;
  line-height: 1.1;
  color: rgba(47,49,56,0.6);

  span {
    position: absolute;
    top: -5px;
    right: 0;
    width: 24px;

    transition: width 750ms cubic-bezier(0.230, 1.000, 0.320, 1.000);

    svg {
      position: absolute;
      font-size: 14px;
      top: 5px;
      right: 5px;
    }

    input {
      font-size: 11px;
      line-height: 1;
      background: #000;
      border: 0;
      border-radius: 4px;
      color: #fff;
      width: 100%;
      box-sizing: border-box;
      padding: 5px;
      outline: none;

      transition: padding 750ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
    }

    &:focus-within {
      width: 100%;

      input {
        padding-right: 24px;
      }
    }
  }
}

hr {
  margin: 10px 0;
  border: 0;
  height: 1px;
  background: rgba(47,49,56,0.1);
}
</style>
