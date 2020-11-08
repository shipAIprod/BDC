<template>
  <section id="chat" :class="{ sidebarOpen: sidebarOpen }">
    <transition appear name="sidebar">
      <section v-if="init" class="sidebar">
        <Groups />
        <Users />
      </section>
    </transition>
    <section class="messenger">
      <transition appear name="messenger">
        <Messenger v-if="activeChannel" />
      </transition>
      <transition appear name="messenger-loading">
        <div class="v-align" v-if="!activeChannel">
          <div class="inner">
            <Notification 
              v-if="groupChannels && groupChannels.length === 0"
              message="Loading Channel..."
              :icon="['fas', 'spinner']" 
              type="info"
            />
          </div>
        </div>
      </transition>
      <div class="overlay" @click="closeSidebar()"></div>
    </section>
    <transition appear name="sign-up">
      <SignUp v-if="showingSignUp" />
    </transition>
  </section>
</template>

<script>
import { mapActions, mapGetters, mapMutations, mapState } from 'vuex';

import Notification from '@/components/Notification';
import Users from '@/components/Users';
import Groups from '@/components/Groups';
import Messenger from '@/components/Messenger';
import SignUp from '@/components/SignUp';

export default {
  name: 'Chat',
  data() {
    return {
      init: false,
      name: undefined,
      group: undefined
    }
  },
  components: {
    Notification,
    Groups,
    Users,
    Messenger,
    SignUp
  },
  computed: {
    ...mapGetters([
      'recentUsers'
    ]),
    ...mapState([
      'showingSignUp',
      'activeChannel',
      'activeUser',
      'channelGroup',
      'ballotWSConnected',
      'sidebarOpen'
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
      this.sidebarOpen && this.setSidebarOpen(false);
    },
    ...mapMutations([
      'setSidebarOpen',
      'showSignUp'
    ]),
    ...mapActions([
      'loginUser',
      'setChannelGroup',
      'loadUsers',
      'loadChannels',
      'signUpUser'
    ])
  },
  async mounted() {
    const urlParams = new URLSearchParams(window.location.search);
    this.group = urlParams.get('group');
    this.name = urlParams.get('name');
    this.avatar = urlParams.get('avatar');
    this.email = urlParams.get('email');

    if(this.group) {
      this.setChannelGroup(this.group);
      await Promise.all([
        this.loadUsers(),
        this.loadChannels()
      ])
    }

    if(localStorage.uuid) {
      await this.loginUser({ 
        name: this.name,
        avatar: this.avatar,
        email: this.email
      });
    } else {
      if(this.name) {
        await this.signUpUser({ 
          name: this.name,
          avatar: this.avatar,
          email: this.email
        });
      } else {
        this.showSignUp(true);
      }
    }

    this.init = true;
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

    @media only screen and (max-width: 768px) {
      left: -100%;
      width: 100%;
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
    }

    .overlay {

      @media only screen and (max-width: 768px) {
        display: block;
      }
    }
  }
}

.sidebar-enter-active, .sidebar-leave-active {
  transition: all 750ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
}
.sidebar-enter, .sidebar-leave-to {
  opacity: 0;
}
</style>
