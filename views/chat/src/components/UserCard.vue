<template>
  <section 
    rel="userCard"
    tabindex="0"
    :style="userCardPosition"
    @blur="blur"
  >
    <div v-if="contextUser" class="align">
      <div class="sidebar">
        <Avatar 
          size="large"
          :name="contextUser.name"
          :image="contextUser.avatar"
        />
      </div>
      <div class="main">
        <div class="row">
          <label>Name</label>
          <span>{{contextUser.name}}</span>
        </div>
        
        <div v-if="contextUser.email" class="row">
          <label>Email Address</label>
          <span>{{contextUser.email}}</span>
        </div>

        <hr />
        <!-- {{contextUser.active}} -->
        <button @click="setActiveChannelById(contextUser.channelId)">Message</button>
      </div>
    </div>
  </section>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';

import Avatar from '@/components/Avatar';

export default {
  name: 'UserCard',
  props: [
    'user',
  ],
  components: {
    Avatar
  },
  computed: {
    ...mapState([
      'contextUser',
      'showUserCard',
      'userCardPosition'
    ])
  },
  methods: {
    ...mapMutations([
      'setContextUser'
    ]),
    ...mapActions([
      'setActiveChannelById'
    ]),
    blur() {
      this.setContextUser(null);
    }
  },
  watch: {
    contextUser(user) {
      if(user) {
        this.$refs.userCard.focus();
      }
    }
  }
}
</script>

<style scoped lang="scss">
section {
  position: fixed;
  display: inline-block;
  top: 0;
  // left: -10000px;
  background: #fff;
  padding: 16px;
  border-radius: 5px;
  box-shadow: 0 4px 16px rgba(60, 40, 40, 0.12);
  margin: 0 0 0 10px;
  // opacity: 0;
  overflow: hidden;
  box-sizing: border-box;
  width: 300px;
  z-index: 100;
  transition: opacity 750ms cubic-bezier(0.230, 1.000, 0.320, 1.000);

  &:focus {
    opacity: 1;
    display: inline-block;
    outline: none;
  }
}

.align {
  display: table;
  width: 100%;
  font-weight: normal;
  font-size: 14.4px;
  color: rgba(47, 49, 56, 1);
  line-height: 1.2;
}

.sidebar {
  width: 1px;
  display: table-cell;
}

.main {
  padding: 0 0 0 12px;
  display: table-cell;
  vertical-align: top;
}

label {
  display: block;
  font-size: 11.2px;
  color: rgba(47, 49, 56, 0.35);
  margin: 12px 0 0 0;
}

.row {

  &:first-child {

    label {
      margin-top: 0;
    }
  }
}

span {
  display: block;
  margin: 2px 0 0 0;
}

hr {
  margin: 12px 0;
  border: 0;
  height: 1px;
  background: rgba(47,49,56,0.1);
}

button {
  margin: 0 0 0 0;
  width: 100%;
  font-size: 16px;
  font-family: "Poppins";
  text-align: center;
  height: 40px;
  padding: 0 15px;
  color: #fff;
  box-sizing: border-box;
  border-radius: 4px;
  border: 0;
  background: #2bbd7e;
  cursor: pointer;
}
</style>
