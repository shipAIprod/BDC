<template>
  <section>
    <h5>HISTORY</h5>
    
    <Message 
      v-for="(message) in activeChannel.messages" :key="message.id"
      :text="message.text"
      :time="message.id"
      :sender="message.sender"
    />
  </section>
</template>

<script>
import { mapState } from 'vuex';

import Message from '@/components/Message.vue';

export default {
  name: 'History',
  components: {
    Message
  },
  computed: {
    ...mapState([
      'activeChannel'
    ])
  }
}
</script>

<style scoped lang="scss">
section {
  overflow: auto;
}
</style>
