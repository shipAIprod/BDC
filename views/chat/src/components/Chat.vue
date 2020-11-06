<template>
  <section id="chat" :class="{ sidebarOpen: isSidebarOpen }">
    <section class="sidebar">
      <Groups />
      <RecentMessages v-if="activeUser && recentUsers.length" />
      <Users v-if="activeUser" />
    </section>
    <section class="messenger">
      <Messenger v-if="activeChannel" />
      <div class="overlay" @click="closeSidebar()"></div>
    </section>
  </section>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';

import Users from '@/components/Users';
import Groups from '@/components/Groups';
import RecentMessages from '@/components/RecentMessages';
import Messenger from '@/components/Messenger';

export default {
  name: 'Chat',
  data() {
    return {
      name: undefined,
      group: undefined
    }
  },
  components: {
    Groups,
    Users,
    RecentMessages,
    Messenger
  },
  computed: {
    ...mapGetters([
      'recentUsers'
    ]),
    ...mapState([
      'activeChannel',
      'activeUser',
      'channelGroup',
      'ballotWSConnected',
      'isSidebarOpen'
    ])
  },
  watch: {
    ballotWSConnected(isConnected) {
      if(isConnected) {
        this.$socket.sendObj({
          action: 'join',
          groupName: `/user:${this.group}`
        });
      } else {
        this.$socket.sendObj({
          action: 'leave',
          groupName: `/user:${this.group}`
        });
      }
    }
  },
  methods: {
    closeSidebar() {
      this.isSidebarOpen && this.setIsSidebarOpen(false);
    },
    ...mapActions([
      'loginUser',
      'setChannelGroup',
      'loadUsers',
      'setIsSidebarOpen'
    ])
  },
  async mounted() {
    const urlParams = new URLSearchParams(window.location.search);
    this.group = urlParams.get('group');
    this.name = urlParams.get('name');

    if(this.group) {
      this.setChannelGroup(this.group);
      await this.loadUsers();
    }

    if(this.name) {
      await this.loginUser({ 
        name: this.name
      });
    }
  }
}
</script>

<style scoped lang="scss">
#chat {
  position: relative;
  width: 100%;
  height: 100%;
  left: 0;

  @media only screen and (max-width: 768px) {
    transition: left 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  }

  .sidebar {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 250px;
    padding: 20px 15px;
    box-sizing: border-box;
    background: #eaebef;
    overflow: auto;
    z-index: 2;
    scrollbar-color: rgba(47, 49, 56, 0.6) rgba(0,0,0,0);

    &::-webkit-scrollbar {
      background: rgba(0,0,0,0);
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(47, 49, 56, 0.6);
      width: 16px;
      border-radius: 8px;
    }

    @media only screen and (max-width: 768px) {
      left: -100%;
      width: 100%;
      // left: -250px;
    }
  }

  .messenger {
    position: absolute;
    left: 250px;
    top: 0;
    bottom: 0;
    right: 0;
    background: #fff;

    @media only screen and (max-width: 768px) {
      left: 0;
    }
  }

  .overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    cursor: pointer;
    z-index: 2;
    display: none;
  }

  &.sidebarOpen {

    @media only screen and (max-width: 768px) {
      left: 100%;
      // left: 250px;
    }

    .overlay {

      @media only screen and (max-width: 768px) {
        display: block;
      }
    }
  }
}
</style>
