<template>
  <section>
    <div class="swpoll-content">
      Leaderboard
      <ul>
        <transition-group appear name="option-list" tag="ul">
          <li v-for="(ranking, index) in rankings" :key="ranking.voterId" :class="[`rank item${index + 1}`]">
            <div class="order-number">
              <p>{{ index + 1 }}</p>
            </div>
            <div class="text">
              <p>{{ ranking.name }}</p>
            </div>
            <p class="points">
              <span class="swvalue">{{ ranking.points || 0 }}</span>
            </p>
          </li>
        </transition-group>
      </ul>
    </div>
  </section>
</template>

<script>
import {mapActions} from 'vuex';

export default {
  name: 'Leaderboard',
  data() {
    return {
      rankings: []
    }
  },
  methods: {
    ...mapActions('voter', [
      'getLeaderboard'
    ])
  },
  async mounted() {
    try {
      this.rankings = await this.getLeaderboard()
    } catch (e) {
      this.rankings = [];
    }
  }
}
</script>

<style scoped lang="scss">
.rank {
  display: flex;
  align-items: center;
  position: relative;
  color: var(--answer-color);
  box-shadow: inset 0 0 0 var(--answer-borderwidth) var(--answer-bordercolor);
  transition: transform 900ms cubic-bezier(0.230, 1.000, 0.320, 1.000),
  box-shadow 350ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  border-radius: var(--answer-radius);
  padding: var(--answer-padding-ver) var(--answer-padding-hor);
  text-decoration: none !important;
  margin-bottom: var(--answer-bottommargin);
  margin-right: 1px;
  transition: .3s ease-out;
  transform: scale(1) translate3d(0, 0, 0);
  opacity: 1;
  backdrop-filter: blur(4px);
  min-height: var(--answer-min-height);

  p {
    margin: 0;
  }

  .text {
    padding-right: 50px;
    flex: 1 1 auto;
    position: relative;
    z-index: 1;
  }

  .order-number {
    transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
    z-index: 1;
    margin: -2px;
    margin-left: -10px;
    margin-right: 14px;
  }

}


</style>
