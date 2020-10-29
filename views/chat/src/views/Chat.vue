<template>
  <section id="chat">
    <Login v-if="loginRequired" />
    <section class="sidebar">
      <Groups />
      <Users />
    </section>
    <section class="messenger">
      <Messenger v-if="activeChannel" />
    </section>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

import Login from '@/components/Login.vue';
import Users from '@/components/Users.vue';
import Groups from '@/components/Groups.vue';
import Messenger from '@/components/Messenger.vue';

export default {
  name: 'Chat',
  props: [
    'uuid',
    'name',
    'group'
  ],
  components: {
    Login,
    Groups,
    Users,
    Messenger
  },
  computed: {
    ...mapState([
      'loginRequired',
      'activeChannel'
    ])
  },
  methods: {
    ...mapActions([
      'initChatApi',
      'initActiveUser',
      'initChatListeners',
      'initChannelGroups',
      'initUsers'
    ])
  },
  mounted() {
    if(this.uuid && this.group) {
      this.initChatApi(this.uuid);
      this.initActiveUser(this.name);
      this.initChatListeners();
      this.initChannelGroups(this.group);
      this.initUsers();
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
  background: #ddd;
}

.messenger {
  position: absolute;
  left: 250px;
  top: 0;
  bottom: 0;
  right: 0;
}
</style>
