<template>
  <section>
    <div class="v-align">
      <div class="inner">
        <h2>Poll Groups</h2>
      </div>
    </div>
  </section>
</template>

<script>
// import {
//   mapActions,
//   mapState
// } from 'vuex';

export default {
  name: 'PollGroups',
  data() {
    return {
    }
  },
  computed: {
    // ...mapState('poll', [])
  },
  methods: {
    // ...mapActions('poll', [])
  },
  async mounted() {
    // load poll groups
  }
}
</script>

<style scoped lang="scss">
section {
  position: absolute;
  top: 40px;
  left: 40px;
  right: 40px;
  bottom: 40px;
  margin: 0 auto;
  min-width: 140px;
  z-index: 100;
  text-align: center;

  > .v-align {
    display: table;
    margin: 0 auto;
    height: 100%;

    > .inner {
      display: table-cell;
      vertical-align: middle;
    }
  }
}

h2 {
  margin: 0 18px;
  font-size: var(--question-fontsize);
  color: var(--question-color);
  transition: all 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  text-align: left;
}
</style>
