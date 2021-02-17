<template>
  <section>
    <div class="v-align">
      <div class="inner">
        <h2>Winner</h2>
        <img class="trophy" src="./../assets/trophy.svg" />
        <p>Congragulations {{winner.name}}, you are the winner!</p>
      </div>
    </div>
  </section>
</template>

<script>
import {
  mapActions,
  mapState
} from 'vuex';

export default {
  name: 'Winner',
  data() {
    return {
      winner: undefined
    }
  },
  computed: {
    ...mapState('poll', [
      'group'
    ])
  },
  methods: {
    ...mapActions('voter', [
      'getLeaderboard'
    ])
  },
  async mounted() {
    try {
      [this.winner] = await this.getLeaderboard(this.group);
    } catch (e) {
      this.winner = undefined;
    }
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

.style-bbl {

  section {
    top: 10px;

    .v-align {
      display: flex;
      flex-direction: column;
    }

    @media screen and (max-width: 768px) {
    }

    .trophy {
      width: 75px;
    }
  }
}
</style>
