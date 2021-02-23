<template>
  <div>
    <Message 
      :text="source.text"
      :attachment="source.attachment"
      :time="source.id"
      :sender="source.sender"
      :channelId="source.channelId"
    />
  </div>
</template>

<script>
import Message from '@/components/Message';

export default {
  name: 'MessageVirtualItem',
  components: {
    Message
  }, 
  props: [
    'index',
    'source'
  ]
}
</script>

<style scoped lang="scss">
</style>
