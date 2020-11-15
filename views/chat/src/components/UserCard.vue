<template>
  <section>
    <Avatar 
      size="large"
      :name="user.name"
      :image="user.avatar"
    />
    {{user.name}}
    {{user.email}}
    <button>Message</button>
  </section>
</template>

<script>
import Avatar from '@/components/Avatar';

export default {
  name: 'UserCard',
  props: [
    'user',
  ],
  components: {
    Avatar
  }
}
</script>

<style scoped lang="scss">
</style>
