<template>
  <div class="swpoll-auth-header">
    <div v-if="isAuthenticated" class="swpoll-userbar">
      <p>Hi, {{ displayName }}</p>
      <a href="#" @click.prevent="logout()">Logout</a>
    </div>
    <div v-if="logo" class="swpoll-userbar-right">
      <img :src="logo" class="swpoll-userbar-logo" />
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
      'email',
      'view',
      'authenticationMethods',
      'isAuthenticated'
    ]),
    ...mapState('pollGroup', [
      'leaderboardEnabled',
    ]),
    displayName() {
      return this.name || this.email || 'Anonymous';
    },
    logo() {
      return this.$store.state.poll.logo || this.$store.state.pollGroup.logo;
    }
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
.swpoll-auth-header {
  position: relative;
  z-index: 10;
}

 .swpoll-userbar {
   z-index: 10;
   display: flex;
   column-gap: 16px;
   justify-content: space-between;
   align-items: center;
   padding: 6px 8px;
   p {
     margin: 0;
     opacity: .5;
   }
   a {
     color: var(--text-color);
     opacity: .5;
     transition: .2s;
     text-decoration: underline;
     &:hover {
       opacity: 1;
       text-decoration: none;
     }
   }
 }
 .swpoll-userbar-logo {
    display: block;
    max-width: 12rem;
    max-height: 5rem;
 }
 .swpoll-userbar-right {
  position: absolute;
  right: 0.5rem;
  margin-top: 0.5rem;
  z-index: 20;
 }

 @media (max-width: 768px) {
   .swpoll-userbar-logo {
     max-width: 10rem;
     max-height: 4rem;
     object-fit: cover;
   }
 }
 @media (max-width: 480px) {
   .swpoll-userbar-logo {
     max-width: 6rem;
     max-height: 3rem;
     object-fit: cover;
   }
 }
</style>
