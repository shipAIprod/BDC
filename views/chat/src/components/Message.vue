<template>
  <div class="message">
    <div class="sidebar">
      <div class="img">
        <Avatar :name="sender.name" />
      </div>
    </div>
    <div class="main">
      <div class="name">
        {{sender.name}}<span class="time">{{formattedTime}}</span>
      </div>
      <p>{{text}}</p>
    </div>
  </div>
</template>

<script>
import Avatar from '@/components/Avatar.vue';

export default {
  name: 'Message',
  components: {
    Avatar
  },
  computed: {
    formattedTime() {
      return this.time;
    }
  },
  props: [
    'sender',
    'text',
    'time'
  ]
}
</script>

<style scoped lang="scss">
</style>
