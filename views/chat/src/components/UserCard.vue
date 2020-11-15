<template>
  <section>
    <Avatar 
      size="large"
      :name="user.name"
      :image="user.avatar"
    />
    {{user}}
    <button>Message</button>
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
