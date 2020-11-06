<template>
  <section id="chat">
    <section class="sidebar">
      <Groups />
      <RecentMessages v-if="activeUser && recentUsers.length" />
      <Users v-if="activeUser" />
    </section>
    <section class="messenger">
      <Messenger v-if="activeChannel" />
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
      'ballotWSConnected'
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
    ...mapActions([
      'loginUser',
      'setChannelGroup',
      'loadUsers',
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
  padding: 20px 15px;
  box-sizing: border-box;
  background: #eaebef;
  overflow: auto;
  scrollbar-color:rgba(47, 49, 56, 0.6) rgba(0,0,0,0);

  &::-webkit-scrollbar {
    background: rgba(0,0,0,0);
  }
}

.messenger {
  position: absolute;
  left: 250px;
  top: 0;
  bottom: 0;
  right: 0;
}
</style>
