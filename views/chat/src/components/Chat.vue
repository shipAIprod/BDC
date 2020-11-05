<template>
  <section id="chat" :class="{ sidebarOpen: isSidebarOpen }">
    <section class="sidebar">
      <Groups />
      <Users v-if="activeUser" />
    </section>
    <section class="messenger">
      <Messenger v-if="activeChannel" />
    </section>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

import Users from '@/components/Users';
import Groups from '@/components/Groups';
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
    Messenger
  },
  computed: {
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
  transition: left 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000);

  @media only screen and (max-width: 1024px) {
    left: -250px;
  }
}

.messenger {
  position: absolute;
  left: 250px;
  top: 0;
  bottom: 0;
  right: 0;
  background: #fff;
  transition: filter 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000),
    background 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000);

  @media only screen and (max-width: 1024px) {
    left: 0;
  }
}

.sidebarOpen {

  .sidebar {
    left: 0;
  }

  .messenger {
    filter: blur(2px);
    background-color: rgba(0,0,0, 0.2);
  }
}
</style>
