<template>
  <section>
    <div class="sidebar">
      <Avatar 
        size="large"
        :name="user.name"
        :image="user.avatar"
      />
    </div>
    <div class="main">
      {{user.name}}
      {{user.email}}
      {{user.active}}
      <button @click="setActiveChannelById(user.channelId)">Message</button>
    </div>
  </section>
</template>

<script>
import { mapActions } from 'vuex';

import Avatar from '@/components/Avatar';

export default {
  name: 'UserCard',
  props: [
    'user',
  ],
  components: {
    Avatar
  },
  methods: {
    ...mapActions([
      'setActiveChannelById'
    ])
  }
}
</script>

<style scoped lang="scss">
button {
  margin: 14px 0 0 0;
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
