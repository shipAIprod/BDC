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
export default {
  name: 'UserCard',
  props: [
    'user',
  ],
  components: {
  }
}
</script>

<style scoped lang="scss">
</style>
