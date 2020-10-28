<template>
  <section>
    <h5>CHANNELS</h5>

    <Notification 
      v-if="channelGroup && channelGroupLoaded && !channelGroupConnected"
      message="Unable to connect to channel group"
      type="error"
    />

    <ul>
      <li
        v-for="(channel) in channels" :key="channel.id"
        v-on:click="setActiveChannel(channel)" 
        v-bind:class="{ 'selected': channel.id === activeChannel.id }"
      >
        {{channel.name}}
      </li>
    </ul>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

import Notification from '@/components/Notification.vue';

export default {
  name: 'Channels',
  components: {
    Notification
  },
  computed: {
    ...mapState([
      'channelGroup',
      'channelGroupConnected',
      'channelGroupLoaded',
      'activeChannel',
      'channels'
    ])
  },
  methods: {
    ...mapActions([
      'setActiveChannel'
    ])
  }
}
</script>

<style scoped lang="scss">
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  padding: 10px;
  cursor: pointer;

  &.selected {
    background: #fff;
    cursor: default;
  }
}
</style>
