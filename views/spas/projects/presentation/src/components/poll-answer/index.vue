<template>
    <div
      class="ex-answer"
      :class="{'ex-answer-overlay' : overlayMode,
       'ex-answer-instructions': instructionsView,
       'ex-answer-dense' : this.multiAnswer === 'dense',
       'ex-answer-denser' : this.multiAnswer === 'denser',
       'ppt-host': isPptView
      }"
      :style="{color: fontColor, 'font-family': fontFamily}">
        <div v-if="smsEnabled" class="ex-answer-no">
            Text
            <span class="ex-no">
              <span>{{ index }}</span>
            </span>
        </div>
        <div
          v-if="data.image"
          class="ex-answer-img">
          <img :src="data.formattedImage">
        </div>
        <div class="ex-answer-result">
          <h3 :title="isPptView ? data.text : ''"
              :style="{color: fontColor, 'font-family': fontFamily}">{{ data.text }}</h3>
          <div v-if="!hideResults" class="ex-bar-wrap">
            <div class="ex-barbg">
              <div class="ex-bar" :class="{'no-votes': !getVotes(), 'less-than-6': getBarWidth() < 6 }" :style="{width: `${getBarWidth()}%`, backgroundColor: barColor || chartThemeColorCode}">
                  <p :style="{color: fontColor, 'font-family': fontFamily}" v-if="pollType !== 'ranking'"
                     class="ex-val">{{ getVotes() }}</p>
              </div>
            </div>
            <p class="ex-val-dense">{{ pollType === 'ranking' ? '' : getVotes() }}</p>
          </div>
        </div>
    </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex';

export default {
  name: 'poll-answer',
  props: {
    index: {
      type: Number
    },
    data: {
      required: true,
      type: Object
    },
    overlayMode: {
      type: Boolean
    },
    instructionsView: {
      type: Boolean
    },
    multiAnswer: {
      type: String
    },
    pollType: {
      type: String
    },
    isPptView: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapGetters([
      'showPercentages',
      'hideResults',
      'barColor',
      'fontColor',
      'fontFamily',
      'chartThemeColorCode'
    ]),
    ...mapState({
      totalVotes: (state) => state.poll.totalVotes,
      smsEnabled: (state) => state.poll.smsEnabled,
    })
  },
  methods: {
    getVotes() {
      // For ranking polls, show the score/points instead of vote count
      if (this.data.score !== undefined) {
        return this.data.score.toFixed(1);
      }
      if (this.showPercentages) {
        return `${this.data.displayPercent ? this.data.displayPercent : 0}%`;
      }
      // Prefer raw count over percentage-derived value to avoid rounding drift
      if (typeof this.data.count === 'number') {
        return this.data.count;
      }
      return (!this.data.percent || !this.totalVotes) ? 0 : Math.round(this.data.percent / 100 * this.totalVotes);
    },
    getBarWidth() {
      // For ranking polls, calculate bar width based on score relative to max score
      if (this.data.score !== undefined) {
        const allOptions = this.$store.state.poll.options;
        const maxScore = Math.max(...allOptions.map(opt => opt.score || 0));
        return maxScore > 0 ? Math.min(100, (this.data.score / maxScore) * 100) : 0;
      }
      // For regular/ranking polls, use percentage (capped to prevent overflow)
      const pct = this.data.percent != null ? this.data.percent : 0;
      return Math.min(100, Math.max(0, pct));
    }
  }
}
</script>

<style scoped lang="scss">
.ex-answer {
  display: flex;
  margin-bottom: 20px;
  h3 {
    font-size: 1.4rem;
    margin-bottom: 8px;
    line-height: 1.1em;
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.ex-answer.ppt-host {
  margin-bottom: 2px;
  h3 {
    font-size: clamp(0.8rem, 1.3vw, 1.05rem);
    margin-bottom: 1px;
    line-height: 1.15;
  }
  .ex-answer-img {
    width: 80px;
    padding-right: 10px;
  }
  .ex-answer-result {
    gap: 0;
  }
  .ex-bar-wrap {
    min-height: 14px;
    flex: 0 0 auto;
  }
  .ex-barbg {
    min-height: 8px;
    max-height: 20px;
  }
  .ex-val {
    padding: 1px 6px;
    font-size: 0.8rem;
  }
  .ex-val-dense {
    display: initial;
    text-align: right;
    min-width: 30px;
    flex: 0 0 auto;
    font-size: clamp(0.7rem, 1.1vw, 0.85rem);
  }
}
.ex-answer-dense,
.ex-answer-denser {
  .ex-answer-result {
    position: relative;
  }
  .ex-val {
    display: none;
  }
  .ex-bar-wrap {
    align-items: center;
    min-height: auto;
  }
  .ex-val-dense {
    display: initial;
    text-align: right;
    min-width: 50px;
    flex: 0 0 auto;
    font-size: 2.5vh;
  }
  .ex-answer-img {
    width: 100px;
  }
  h3 {
    font-size: 2.5vh;
    margin-bottom: 4px;
    max-width: 90%;
  }
}
.ex-answer-denser {
  .ex-answer-img {
    width: 60px;
  }
  .ex-answer-no {
    font-size: 2vh;
    .ex-no {
      span {
        padding: 3px 10px 2px 6px;
      }
    }
  }
}
.ex-answer-overlay {
  .ex-barbg {
    background-color: rgba(0, 0, 0, 0.25);
  }
  .ex-answer-no {
    .ex-no {
      span {
        background-image: url("~@/assets/img/votebg-light.svg");
        color: #000;
      }
    }
  }
}
.ex-answer-no {
  padding-right: 16px;
  flex: 0 0 auto;
  .ex-no {
    display: inline-flex;
    position: relative;
    color: $color-white;
    span {
      position: relative;
      z-index: 2;
      background-image: url("~@/assets/img/votebg.svg");
      background-repeat: no-repeat;
      background-size: auto 100%;
      background-position: top right;
      border-top-left-radius: 4px;
      border-bottom-left-radius: 4px;
      padding: 4px 12px 3px 8px;
      border-radius: 3px;
      line-height: 1em;
      font-weight: 600;
      margin-left: 2px;
    }
  }
}
.ex-answer-img {
  flex: 0 0 auto;
  width: 140px;
  padding-right: 16px;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 5px;
  }
}
.ex-answer-result {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ex-bar-wrap {
  flex: 1 1 auto;
  display: flex;
  min-height: 30px;
}
.ex-barbg {
  background-color: rgba($main, 0.1);
  border-radius: $element-roundness;
  position: relative;
  min-height: 12px;
  max-height: 50px;
  flex: 1 1 auto;
  overflow: hidden;
}
.ex-bar {
  background-color: $theme-primary;
  color: $theme-bar-text;
  border-radius: $element-roundness;
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
}
.ex-bar.no-vote {
  justify-content: flex-start;
}

.less-than-6 .ex-val {
  position: absolute;
  left: 0;
}
.ex-val-dense {
  display: none;
  margin: 0;
  font-size: 1.25rem;
  line-height: 1em;
}
.ex-val {
  margin: 0;
  padding: 5px 10px;
  font-weight: 600;
  font-size: 1.4rem;
  justify-self: flex-end;
}
.ex-answer-instructions {
  background-color: rgba($color-black, .15);
  border-radius: $element-roundness;
  padding: 16px 20px;
  align-items: center;
  font-size: 1.2em;
  margin-bottom: 16px;
  .ex-barbg, .ex-answer-img {
    display: none;
  }
  h3 {
    margin-bottom: 0;
    position: relative;
    font-size: 2rem;
  }
}
</style>
