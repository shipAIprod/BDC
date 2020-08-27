<template>
  <section>
    <div>
      <input type="checkbox" id="showTimer" v-model="showTimer">
      <label for="showTimer">Timer</label>
    </div>
    <div>
      <input type="checkbox" id="showThankYou" v-model="showThankYou">
      <label for="showThankYou">Thank You</label>
    </div>
    <div>
      <input type="checkbox" id="showResults" v-model="showResults">
      <label for="showResults">Results</label>
    </div>
    <div>
      <input type="checkbox" id="showAnimatedBackground" v-model="showAnimatedBackground">
      <label for="showAnimatedBackground">Animated Background</label>
    </div>
  </section>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'Admin',
  props: {
  },
  computed: {
    showTimer: {
      get() {
        return this.$store.state.showTimer;
      },
      set() {
        this.toggleSetting('showTimer');
      }
    },
    showThankYou: {
      get() {
        return this.$store.state.showThankYou;
      },
      set() {
        this.toggleSetting('showThankYou');
      }
    },
    showResults: {
      get() {
        return this.$store.state.showResults;
      },
      set() {
        this.toggleSetting('showResults');
      }
    },
    showAnimatedBackground: {
      get() {
        return this.$store.state.showAnimatedBackground;
      },
      set() {
        this.toggleSetting('showAnimatedBackground');
      }
    }
  },
  methods: {
    ...mapActions(['enableVoting', 'resetVotes', 'toggleSetting'])
  }
}
</script>

<style scoped lang="scss">
section {
  position: fixed;
  top: 0;
  left: 0;
  width: 200px;
  padding: 16px;
  border-radius: 0 0 12px 0;
  background: rgba(0,0,0,0.5);
}

label {
  display: inline-block;
  font-size: 12px;
  margin: 0 0 0 5px;
}
</style>
