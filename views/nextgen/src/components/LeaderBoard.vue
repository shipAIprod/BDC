<template>
  <div>
    LEADERBOARD
  </div>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'Leaderboard',
  methods: {
    ...mapActions('voter', [
      'signup'
    ])
  },
  async mounted() {
    this.signup();
  }
}
</script>

<style scoped>

</style>
