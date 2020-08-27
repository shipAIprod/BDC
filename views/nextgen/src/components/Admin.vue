<template>
  <section>
    <div>
      <label for="showTimer">Timer</label>
      <input type="checkbox" id="showTimer" v-model="showTimer">
    </div>
    <div>
      <label for="showThankYou">Thank You</label>
      <input type="checkbox" id="showThankYou" v-model="showThankYou">
    </div>
    <div>
      <label for="showResults">Results</label>
      <input type="checkbox" id="showResults" v-model="showResults">
    </div>
    <div>
      <label for="showAnimatedBackground">Animated Background</label>
      <input type="checkbox" id="showAnimatedBackground" v-model="showAnimatedBackground">
    </div>
    <div>
      <label for="showMultiVote">Multi-Vote</label>
      <input type="checkbox" id="showMultiVote" v-model="showMultiVote">
    </div>
    <div>
      <label for="cornerStyle">Corner Style</label>
      <select v-model="cornerStyle">
        <option v-for="option in ['round', 'square']" :key="option" v-bind:value="option">
          {{ option }}
        </option>
      </select>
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
    },
    showMultiVote: {
      get() {
        return this.$store.state.showMultiVote;
      },
      set() {
        this.toggleSetting('showMultiVote');
      }
    },
    cornerStyle: {
      get() {
        return this.$store.state.cornerStyle;
      },
      set(newValue) {
        this.setCornerStyle(newValue);
      }
    },
  },
  methods: {
    ...mapActions(['toggleSetting', 'setCornerStyle'])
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
  z-index: 106;
}

div {
  display: flex;
  width: 100%;
  margin: 2px 0 0 0;
  border-bottom: 1px solid rgba(0,0,0,0.2);
}

label {
  flex: 1 1 auto;
  font-size: 12px;
  margin: 2px 5px 2px 0;
  white-space: nowrap;
  cursor: pointer;
}

input,
select {
  flex: 0 0 auto;
  margin: 0;
  display: inline-block;
  font-size: 12px;
}

input {
  margin: -1px 0 0 0;
}
</style>
