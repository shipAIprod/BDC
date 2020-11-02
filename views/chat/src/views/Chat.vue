<template>
  <section id="chat">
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

import Users from '@/components/Users.vue';
import Groups from '@/components/Groups.vue';
import Messenger from '@/components/Messenger.vue';

export default {
  name: 'Chat',
  props: [
    'name',
    'group'
  ],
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
      'initChatApi',
      'initActiveUser',
      'initChatListeners',
      'initChannels',
      'initUsers'
    ])
  },
  async mounted() {
    if(this.name) {
      await this.loginUser({ 
        name: this.name,
        group: this.group
      });
    }
    // if(this.uuid && this.group) {
    //   this.initChatApi(this.uuid);
    //   await this.initActiveUser();
    //   this.initChatListeners();
    //   this.initUsers();
    //   this.initChannels(this.group);
    // }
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
}

.messenger {
  position: absolute;
  left: 250px;
  top: 0;
  bottom: 0;
  right: 0;
}
</style>
