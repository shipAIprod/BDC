<template>
    <div 
      class="ex-poll"
      :class="{
        'ex-poll-overlay': pollOptions.backgroundImage
      }"
      :style="{
        color: pollOptions.textColor,
        backgroundColor: pollOptions.backgroundColor,
        backgroundImage: 'url(' + require(`@/assets/img/${pollOptions.bgImage}`) + ')'
      }">
        <div class="ex-poll-head">
          <h2>{{ pollOptions.title }}</h2>
        </div>
        <div class="ex-poll-answers">
          <template v-for="(poll, index) in pollData">
            <poll-answer :key="index" :index="index + 1" :title="poll.title" :votes="poll.votes" :totalVotes="poll.totalVotes" :answerImg="poll.answerImg" :overlayMode="pollOptions.backgroundImage" />
          </template>
        </div>
    </div>
</template>

<script>

import PollAnswer from "../poll-answer/"

export default {
  name: 'poll',
  props: {
        pollOptions: {
          type: Object
        },
        pollData: {
            type: Array
        },
  },
  components: { PollAnswer },
}
</script>

<style scoped lang="scss">
.ex-poll {
  padding: $poll-padding;
  border-radius: $element-roundness;
  height: 100%;
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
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
    background-color: rgba(0,0,0,.65);
  }
  .ex-poll-head,
  .ex-poll-answers {
    position: relative;
    z-index: 2;
  }
}
.ex-poll-head {
  padding-bottom: 40px;
  h2 {
    font-weight: 600;
    font-size: 1.8rem;
  }
}
</style>
