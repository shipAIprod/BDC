<template>
  <section>
    <h5>HISTORY</h5>

    <ul>
    <li 
      v-for="(message) in activeChannel.messages" :key="message.id"
    >
      {{message.text}} - {{message.from}}
    </li>
  </ul>
  </section>
</template>

<script>
import { mapState } from 'vuex'
export default {
  name: 'History',
  components: {},
  computed: {
    ...mapState([
      'activeChannel'
    ])
  }
}
</script>

<style scoped lang="scss">
</style>
