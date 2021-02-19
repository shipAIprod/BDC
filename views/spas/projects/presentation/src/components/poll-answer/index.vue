<template>
    <div
      class="ex-answer"
      :class="{'ex-answer-overlay' : overlayMode }"
      :style="{color: fontColor, 'font-family': fontFamily}">
        <div v-if="true" class="ex-answer-no"> <!-- @todo -->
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
          <h3>{{ data.text }}</h3>
          <div v-if="!hideResults " class="ex-barbg">
            <div class="ex-bar" :style="{width: `${data.percent}%`, backgroundColor: barColor}">
                <p :style="{color: fontColor, 'font-family': fontFamily}"
                   v-if="totalVotes"
                   class="ex-val">{{ showPercentages ? `${data.percent}%` : Math.round(data.percent / 100 * totalVotes) }}</p>
            </div>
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
    }
  },
  computed: {
    ...mapGetters([
      'showPercentages',
      'hideResults',
      'barColor',
      'fontColor',
      'fontFamily'
    ]),
    ...mapState({
      totalVotes: (state) => state.poll.totalVotes
    })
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
}
.ex-barbg {
  background-color: rgba($main, 0.1);
  border-radius: $element-roundness;
  height: $bar-height;
  position: relative;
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
}
.ex-val {
  margin: 0;
  padding: 5px 10px;
  font-weight: 600;
  font-size: 1.4rem;
  justify-self: flex-end;
}
</style>
