<template>
  <section>
    <div class="v-align">
      <div class="inner">
        <h2>Answers Summary</h2>
        <span>You had {{ getCountIncorrect }} of {{ getCountTotal }} incorrect answers</span>
        <transition-group appear name="option-list" tag="ul">
          <li
            class="option-list answer-list"
            v-for="(summary, index) in summaryList" :key="index + 1"
          >
            <div class="top">
              <div class="number">Q{{ index + 1}}</div>
              <div class="status-correct" v-if="summary.correct"><span class="status-text">Correct</span></div>            
              <div class="status-incorrect" v-if="!summary.correct"><span class="status-text">Incorrect</span></div>
            </div>
            <div class="question">
              <p>{{ summary.questionText}}</p>
            </div>
            <div class="answer">
              <span class="answer-title">Correct Answer</span>
              <span class="answer-content">{{ summary.correctAnswerText}}</span>
            </div>
            <div class="answer" v-if="!summary.correct">
              <span class="answer-title">Your Answer</span>
              <span class="answer-content">{{ summary.answerText}}</span>
            </div>
            <div class="history-link" v-if="summary.storyLinkURL">
              <a class="history-link-content" :href="summary.historyLink" target="_blank">Learn more about this</a>
            </div>
          </li>
        </transition-group>        
      </div>
    </div>
  </section>
</template>

<script>
  import {
  mapActions
} from 'vuex';

export default {
  name: 'Summary',
  data() {
    return {
      summaryList: []
    }
  },
  computed: {
    getCountIncorrect() {
      return this.summaryList.filter( x => !x.correct ).length;
    },
    getCountTotal() {
      return this.summaryList.length;
    }
  },
  methods: {
    ...mapActions('voter', [
      'getVoterSummary'
    ])
  },
  async mounted() {
    try {
      console.log('sdasaa');
      this.summaryList = await this.getVoterSummary();
      console.log(this.summaryList);
    } catch (e) {
      this.summaryList = [];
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
  overflow-x: auto;

  > .v-align {
    display: table;
    margin: 0 auto;
    height: 100%;

    > .inner {
      display: flex;
      flex-direction: column;
      vertical-align: middle;
    }
  }
}

ul {
  padding: 0;
  list-style: none;
  display: inline-block;
}

h2 {
  margin: 0 18px;
  font-size: var(--question-fontsize);
  color: var(--question-color);
  transition: all 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  text-align: center;
}

.answer-list {
  align-items: center;
  position: relative;
  // color: var(--answer-color);
  color: #000;
  box-shadow: inset 0 0 0 var(--answer-borderwidth) var(--answer-bordercolor);
  // background-color: var(--answer-bg);
  background-color: #fff;
  transition: transform 900ms cubic-bezier(0.230, 1.000, 0.320, 1.000),
              box-shadow 350ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  border-radius: 15px;
  padding: var(--answer-padding-ver) var(--answer-padding-hor);
  text-decoration: none !important;
  margin-bottom: var(--answer-bottommargin);
  margin-right: 1px;
  transition: .3s ease-out;
  transform: scale(1) translate3d(0,0,0);
  opacity: 1;
  backdrop-filter: blur(4px);
  min-height: var(--answer-min-height);
  text-align: left;

  p {
    margin: 0;
  }

  .top {
    display: flex;
    justify-content: space-between;
    padding-bottom: 10px;
  }

  .number {
    display: flex;
    color: #666
  }

  .status-correct {
    display: flex;
    color: #fff;
    background: green;
    border-radius: 25px;
    padding: 1px;
    width: 100px;
    height: 20px;
    align-items: center;  
  }

  .status-incorrect {
    display: flex;
    color: #fff;
    background-color: red;
    border-radius: 25px;
    padding: 1px;
    width: 100px;
    height: 20px;  
    align-items: center;
  }

  .status-text {
    width: 100%;
    text-align: center;
  }
  .question {
    display: flex;
    padding-bottom: 15px;
  }

  .answer {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding-bottom: 15px;

    &-title {
      color: #666;
    }
  }

  .history-link {
    display: flex;

    &-content {
      color: rgb(72, 175, 209);
      text-decoration: none;
    }
  }
}
</style>
