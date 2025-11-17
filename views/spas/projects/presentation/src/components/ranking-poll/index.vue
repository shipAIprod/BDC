<template>
  <div class="ex-ranking-poll">
    <div v-if="pollId && type === 'ranking' && vizualizationType === 'bar'" class="ex-poll-answers"
         :class="{
           'ex-poll-answers-dense': multiAnswer === 'dense',
           'ex-poll-answers-denser': multiAnswer === 'denser'
         }">
      <poll-answer
        v-for="(option, index) in sortedOptions"
        :key="option.id"
        :overlayMode="!!presentationBackground"
        :multiAnswer="multiAnswer"
        :index="index + 1"
        :data="option"
        :pollType="type"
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
      console.log('sortedOptions running for pollType: ', this.type);
      // Sort options by their score/points (descending order for ranking)
      return [...this.options].sort((a, b) => (b.percent || 0) - (a.percent || 0));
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
