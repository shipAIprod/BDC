<template>
  <section>
    <h5>USERS</h5>

    <ul>
      <li
        v-for="(user) in users" :key="user.uuid"
        v-bind:class="{ 'inactive': !user.active }"
      >
        {{user.name}}<span class="you" v-if="activeUser.uuid === user.uuid">you</span>
      </li>
    </ul>
  </section>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';

export default {
  name: 'Channels',
  computed: {
    ...mapGetters([
      'orderedUsers'
    ]),
    ...mapState([
      'users',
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
  }
}

.you {
  opacity: 0.6;
  padding: 0 0 0 8px;
}
</style>
