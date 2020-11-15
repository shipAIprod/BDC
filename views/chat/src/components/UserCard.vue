<template>
  <section>
    {{user}}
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
