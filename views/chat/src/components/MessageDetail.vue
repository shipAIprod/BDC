<template>
  <div>
    <Message 
      :text="activeMessage.text"
      :pinned="activeMessage.pinned"
      :attachment="activeMessage.attachment"
      :time="activeMessage.id"
      :sender="activeMessage.sender"
      :channelId="activeMessage.channelId"
    />

    <div v-for="reply in sortedReplies" :key="reply.actionId">
      {{reply.value}}
    </div>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import Message from '@/components/Message';

export default {
  name: 'MessageDetail',
  components: {
    Message
  },
  computed: {
    ...mapState([
      'activeChannel',
      'activeMessageId'
    ]),
    ...mapGetters([
      'messageById',
      'messageActionsById'
    ]),
    activeMessage() {
      return this.messageById({
        channelId: this.activeChannel.id,
        messageId: this.activeMessageId
      });
    },
    sortedReplies() {
      return this.messageActionsById({
        channelId: this.activeChannel.id,
        messageId: this.activeMessageId
      }).filter((action) => (action.type === 'reply'));
    }
  }
}
</script>

<style scoped lang="scss">
</style>
