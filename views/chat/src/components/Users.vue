<template>
  <section>
    <h5>USERS</h5>

    <ul>
      <li
        v-for="user in activeUsers" :key="user.uuid"
        v-bind:class="{ 'inactive': !user.active }"
      >
        {{user.name || user.uuid}}<span class="you" v-if="activeUser.uuid === user.uuid">you</span>
      </li>
    </ul>
  </section>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';

export default {
  name: 'Channels',
  computed: {
    sortUsers() {
      const ordered = {};
      return Object.keys(this.activeUsers).sort((a, b) => {
        if(a.name > b.name) {
          return -1;
        }
        if(a.name < b.name) {
          return 1;
        }
        return 0;
      }).forEach((key) => {
        ordered[key] = this.activeUsers[key];
      });
    },
    ...mapGetters([
      'activeUsers'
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
    // display: none;
  }
}

.you {
  opacity: 0.6;
  padding: 0 0 0 8px;
}
</style>
