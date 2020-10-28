<template>
  <section>
    CHANNELS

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

export default {
  name: 'Channels',
  computed: {
    ...mapState([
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
  margin: 20px 0;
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
