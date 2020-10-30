<template>
  <section>
    <h5>Users</h5>

    <ChannelRow
      v-for="user in activeUsers" :key="user.uuid"
      :channel-id="user.channel.id"
      :name="user.channel.name"
      :you="activeUser.uuid === user.uuid"
    />
  </section>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';

import ChannelRow from '@/components/ChannelRow.vue';

export default {
  name: 'Channels',
  components: {
    ChannelRow
  },
  computed: {
    ...mapGetters([
      'activeUsers'
    ]),
    ...mapState([
      'channels',
      'activeUser'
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
h5 {
  margin: 20px 0 10px 0;
}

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

  &.inactive {
    cursor: default;
    opacity: 0.5;
    // display: none;
  }
}

.you {
  opacity: 0.6;
  padding: 0 0 0 8px;
}
</style>
