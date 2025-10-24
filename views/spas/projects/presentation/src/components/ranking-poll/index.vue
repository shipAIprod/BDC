<template>
  <div class="ex-ranking-poll">
    <div v-if="pollId && type === 'ranking' && vizualizationType === 'bar'" class="ex-poll-answers"
         :class="{
           'ex-poll-answers-dense': multiAnswer === 'dense',
           'ex-poll-answers-denser': multiAnswer === 'denser'
         }">
      <poll-answer
        v-for="(option, index) in sortedOptions"
        :key="`${forceUpdateKey}-${option.id}-${option.score}-${index}`"
        :overlayMode="!!presentationBackground"
        :multiAnswer="multiAnswer"
        :index="index + 1"
        :data="option"
      />
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import PollAnswer from '../poll-answer';

export default {
  name: 'ranking-poll',
  components: {
    PollAnswer
  },
  data() {
    return {
      forceUpdateKey: 0
    }
  },
  computed: {
    ...mapGetters([
      'hideResults',
      'showAudience',
      'vizualizationType'
    ]),
    ...mapGetters('poll', ['pollId']),
    ...mapState({
      options: (state) => state.poll.options,
      type: (state) => state.poll.pollType,
      presentationBackground: (state) => state.poll.presentationBackground,
      totalVotes: (state) => state.poll.totalVotes
    }),
    multiAnswer() {
      const optionCount = this.options.length;
      const medium = 6;
      const high = 12;
      if (optionCount >= high) {
        return 'denser';
      } else if (optionCount > medium && optionCount < high) {
        return 'dense';
      } else {
        return 'none';
      }
    },
    sortedOptions() {
      // Sort options by their score/points (descending order for ranking)
      const sorted = [...this.options].sort((a, b) => (b.score || 0) - (a.score || 0));
      
      console.log('Ranking sorted options:', sorted.map(o => `${o.text}: ${o.score} points`));
      console.log('Original options:', this.options.map(o => `${o.text}: ${o.score} points`));
      
      return sorted;
    }
  },
  watch: {
    // Watch for changes in options to force re-render
    options: {
      handler(newOptions, oldOptions) {
        console.log('Ranking options changed:', newOptions);
        console.log('Old ranking options:', oldOptions);
        this.forceReRender();
      },
      deep: true,
      immediate: true
    },
    // Also watch for changes in the computed sortedOptions
    sortedOptions: {
      handler(newSorted, oldSorted) {
        console.log('Sorted options changed:', newSorted);
        console.log('Old sorted options:', oldSorted);
        this.forceReRender();
      },
      deep: true
    }
  },
  methods: {
    forceReRender() {
      this.forceUpdateKey++;
      console.log('Force update key incremented:', this.forceUpdateKey);
      
      // Force DOM update
      this.$nextTick(() => {
        this.$forceUpdate();
        console.log('Force update applied for ranking');
      });
    }
  }
}
</script>

<style scoped lang="scss">
.ex-ranking-poll {
  .ex-poll-answers {
    display: flex;
    flex-direction: column;
    height: 100%;

    &.ex-poll-answers-dense {
      .ex-answer {
        flex: 1 1 auto;
      }
    }

    &.ex-poll-answers-denser {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      grid-template-rows: 1fr;
      grid-auto-rows: 1fr;
      grid-gap: 0 50px;
    }
  }
}
</style>
