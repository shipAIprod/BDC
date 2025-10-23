<template>
    <div
      class="ex-poll"
      :class="{
        'ex-poll-overlay': false,
        'with-user-logo': logo
      }"
      :style="{
        color: '#102037',
        backgroundColor: presentationBackground ? '' : backgroundColor || '#e2e3e7',
        backgroundImage: `url(${presentationBackground})`
      }"
    >  <!-- @todo: Replace all constants with vars in page settings store, poll store, etc -->
      <div v-if="!pollId" class="not-found-warning">
        The poll you are looking for might have been removed or is unavailable.
      </div>
      <div
        class="ex-poll-head"
        :class="{
        'ex-poll-head-dense' : this.multiAnswer === 'dense',
        'ex-poll-head-denser' : this.multiAnswer === 'denser'
        // 'ex-poll-head-withsponsor': pollOptions.sponsorLogoImage
      }">
        <div v-if="false" class="ex-poll-headimg">
          <img :src="require(`@/assets/img/answerimg2.jpg`)" alt="Poll title image">
        </div>
        <div class="ex-poll-headcopy">
          <div v-if="pollId && type === 'poll' && !hideResults && showAudience" class="total-votes">
            <svg-icon icon="audience" :color="fontColor"></svg-icon>
            <span :style="{ color: fontColor }">
              {{ totalVotes }}
            </span>
          </div>
          <h2 v-if="pollId" :style="{
            color: fontColor !== 'multiColor' && fontColor || type === 'wordCloud' && wcThemeColorCode || type === 'qa' && qaThemeColorCode || '#000000',
            'font-family': fontFamily
          }">{{ question }}</h2>
        </div>

        <div
          v-if="logo"
          class="ex-poll-sponsor">
          <img :src="logo" alt="User Logo" />
        </div>
      </div>
      <div v-if="pollId && type === 'poll' && vizualizationType === 'bar'" class="ex-poll-answers"
       :class="{
        'ex-poll-answers-dense': multiAnswer === 'dense',
        'ex-poll-answers-denser': multiAnswer === 'denser'
        }">
        <poll-answer
          v-for="(option, index) in sortedOptionsData"
          :key="`${updateKey}-${option.id}-${option.percent}-${index}`"
          :overlayMode="!!presentationBackground"
          :multiAnswer="multiAnswer"
          :index="index + 1" :data="option"
        />
      </div>
      <pie-chart
        v-if="pollId && type === 'poll' && vizualizationType === 'donut'"
      />
      <word-cloud
        v-if="pollId && type === 'wordCloud'"
        :overlayMode="!!presentationBackground"
        >
      </word-cloud>

      <questions-answer
        v-if="pollId && type === 'qa'"
        :overlayMode="!!presentationBackground"
      >
      </questions-answer>

      <ranking-poll
        v-if="pollId && type === 'ranking'"
      >
      </ranking-poll>

    </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import SvgIcon from '../svg-icon';
import PollAnswer from '../poll-answer';
import WordCloud from '../word-cloud';
import QuestionsAnswer from '../qa';
import PieChart from '../pie-chart';
import RankingPoll from '../ranking-poll';

export default {
  name: 'poll',
  components: {
    SvgIcon,
    PollAnswer,
    WordCloud,
    QuestionsAnswer,
    PieChart,
    RankingPoll
  },
  data() {
    return {
      sortedOptionsData: [],
      updateKey: 0
    }
  },
  computed: {
    ...mapGetters([
      'backgroundColor',
      'fontColor',
      'fontFamily',
      'wcThemeColorCode',
      'qaThemeColorCode',
      'hideResults',
      'showAudience',
      'vizualizationType'
    ]),
    ...mapGetters('poll', ['pollId']),
    ...mapState({
      logo: (state) => state.user.logo,
      options: (state) => state.poll.options,
      question: (state) => state.poll.question,
      type: (state) => state.poll.pollType,
      presentationBackground: (state) => state.poll.presentationBackground,
      wordCloudData: (state) => state.poll.wordCloudData,
      totalVotes: (state) => state.poll.totalVotes
    }),
    multiAnswer: function(){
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
      
      if (!this.options || this.options.length === 0) {
        console.log('No options available');
        return [];
      }
      
      const sorted = [...this.options].sort((a, b) => {
        const percentA = a.percent || 0;
        const percentB = b.percent || 0;
        console.log(`Comparing: ${a.text} (${percentA}%) vs ${b.text} (${percentB}%)`);
        return percentB - percentA;
      });
      
      console.log('sortedOptions computed - sorted:', sorted);
      console.log('sortedOptions computed - sorted order:', sorted.map(o => `${o.text}: ${o.percent}%`));
      return sorted;
    }
  },
  watch: {
    options: {
      handler(newOptions) {
        console.log('options changed:', newOptions);
        this.updateSortedOptions();
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    updateSortedOptions() {
      if (!this.options || this.options.length === 0) {
        this.sortedOptionsData = [];
        return;
      }
      
      const sorted = [...this.options].sort((a, b) => {
        const percentA = a.percent || 0;
        const percentB = b.percent || 0;
        return percentB - percentA;
      });
      
      console.log('New sorted order:', sorted.map(o => `${o.text}: ${o.percent}%`));
      
      // Forzar la reactividad de Vue
      this.$set(this, 'sortedOptionsData', []);
      this.updateKey++;
      this.$nextTick(() => {
        this.$set(this, 'sortedOptionsData', sorted);
        console.log('DOM should be updated now with:', this.sortedOptionsData.length, 'options');
        console.log('Update key:', this.updateKey);
      });
    }
  },
  mounted() {
    console.log('Component mounted - options:', this.options);
    console.log('Component mounted - sortedOptions:', this.sortedOptions);
  }
}
</script>

<style scoped lang="scss">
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
.ex-poll {
  padding: $poll-padding;
  border-radius: $element-roundness;
  min-height: 100%;
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
  display: flex;
  flex-direction: column;
}
.with-user-logo {
  position: relative;
  padding-top: 55px;
}
.ex-poll-overlay {
  position: relative;
  color: $color-white !important;
  &::before {
    content: "";
    display: inline-block;
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    border-radius: $element-roundness;
    background-color: rgba(0, 0, 0, 0.65);
  }
  .ex-poll-head,
  .ex-poll-answers {
    position: relative;
    z-index: 2;
  }
  .ex-no {
    color: $main;
  }
}
.ex-poll-head {
  padding-bottom: 40px;
  display: flex;
  flex: 0 0 auto;
  h2 {
    font-weight: 600;
    font-size: 1.8rem;
  }
  &.ex-poll-head-dense,
   &.ex-poll-head-denser {
     padding-bottom: 20px;
   }
  &.ex-poll-head-denser {
    h2 {
      font-size: 1.6rem;
    }
  }
}
.ex-poll-head-withsponsor {
  padding-right: 140px;
}
.ex-poll-headimg {
  width: 200px;
  margin-right: 20px;
  flex: 0 0 auto;
  img {
    width: 100%;
    height: auto;
    max-height: 160px;
    object-fit: cover;
    border-radius: $element-roundness;
  }
}
.ex-poll-headcopy {
  flex: 1 1 auto;
  .total-votes {
    position: relative;
    float: right;
    margin-top: 5px;
    span {
      font-size: 20px;
    }
    .svg-container {
      display: inline-block;
    }
  }
}

.ex-poll-sponsor {
  position: absolute;
  right: 0;
  top: -5px;
  width: 150px;
  max-width: 150px;
  height: 60px;
  background-color: $color-white;
  border-radius: $element-roundness;
  border-bottom-right-radius: 0;
  border-top-left-radius: 0;
  color: #000;
  img {
    position: absolute;
    margin-left: 5px;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    max-width: 78%;
    max-height: 86%;
    width: 100% !important;
    height: auto !important;
  }
}
.darktheme .ex-poll-sponsor {
  background-color: #2F323B;
}

.not-found-warning {
  color: #f28c8c;
  font-size: 20px;
}

@media only screen and (max-width: 1200px) {
  .ex-poll {
    padding: 2vw 3vw;
  }
  .ex-poll-head {
    h2 {
      font-size: 1.5rem;
    }
  }
  .with-user-logo {
    padding-top: 55px;
  }
  .ex-poll-head {
    padding-bottom: 3vw;
  }
  .ex-poll-sponsor {
    width: 15vw;
  }
}
</style>
