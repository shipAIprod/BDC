<template>
  <section>
    <div class="sidebar">
      <Avatar 
        size="large"
        :name="user.name"
        :image="user.avatar"
      />
      <div class="main">
        {{user}}
        <button>Message</button>
      </div>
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
</style>
