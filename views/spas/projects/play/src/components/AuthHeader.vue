<template>
  <div class="header play-user-name">
    <div class="header-inner">
      <span class="header-name" v-if="name.length">
        Hi <span class="user-name">{{name}}</span>
      </span>
      <span class="header-score">
        <a v-if="view === 'poll' && leaderboardEnabled" @click="switchView('leaderboard')">
          <span>Show Leaderboard</span>
        </a>
        <a v-if="view === 'leaderboard'" @click="switchView('poll')">
          <span>Show Poll</span>
        </a>
      </span>
      <span class="header-logout">
        <a href="#" @click.prevent="logout()">
          <span>Logout</span>
        </a>
      </span>
    </div>
  </div>
</template>

<script>
import {
  mapState,
  mapActions
} from 'vuex';

export default {
  name: 'AuthHeader',
  props: {
  },
  computed: {
    ...mapState('voter', [
      'name',
      'view',
      'leaderboardEnabled'
    ])

  },
  methods: {
    ...mapActions('voter', [
      'switchView',
      'logout'
    ])
  }
}
</script>

<style scoped lang="scss">
 .header {
   z-index: 10;
   position: fixed;
   right: 0;
   .header-inner {
     float: right;
     padding: 15px;
     .header-score,
     .header-logout,
     .header-name {
       padding: 10px;
     }
     .user-name {
       font-style: italic;
     }
   }
   a {
     cursor: pointer;
   }
 }
</style>
