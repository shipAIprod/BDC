<template>
    <div class="ex-answer">
        <div class="ex-answer-no">
            Text 
            <span class="ex-no">
              <span>{{this.index}}</span>
            </span>
        </div>
        <div class="ex-answer-result">
            <h3>{{ title }}</h3>
            <div class="ex-barbg">
            <div class="ex-bar" :style="{width: `${this.votes / this.totalVotes * 100}%`}">
                <p class="ex-val">{{ votes }}</p>
            </div>
            </div>
        </div>
    </div>
</template>

<script>


export default {
  name: 'poll-answer',
  props: {
    index: {
      type: Number
    },
    title: {
        type: String,
        default: 'This is a poll answer'
    },
    votes: {
        type: Number,
        default: 0
    },
    totalVotes: {
        type: Number,
        default: 0
    }
  },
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
.ex-answer-no {
  padding-right: 16px;
  flex: 0 0 auto;
  .ex-no {
    width: 60px;
    display: inline-flex;
    position: relative;
    color: $color-white;
    span {
      position: relative;
      z-index: 2;
      background-color: $main;
      padding: 2px 8px;
      padding-top: 3px;
      border-radius: 3px;
      line-height: 1em;
      font-weight: 600;
    }
  }
}
.ex-answer-result {
  flex: 1 1 auto;
}
.ex-barbg {
  background-color: rgba($main, .1);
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
