<template>
    <div
      class="ex-poll"
      :class="{
        'ex-poll-overlay': false
      }"
      :style="{
        color: '#102037',
        backgroundColor: presentationBackground ? '' : backgroundColor,
        backgroundImage: `url(${presentationBackground})`
      }"
    >  <!-- @todo: Replace all constants with vars in page settings store, poll store, etc -->
      <div
        class="ex-poll-head"
        :class="{
        // 'ex-poll-head-withsponsor': pollOptions.sponsorLogoImage
      }">
        <div v-if="false" class="ex-poll-headimg">
          <img :src="require(`@/assets/img/answerimg2.jpg`)" alt="Poll title image">
        </div>
        <div class="ex-poll-headcopy">
          <h2 :style="{color: fontColor, 'font-family': fontFamily}">{{ question }}</h2>
        </div>
      </div>
      <div v-if="type === 'poll'" class="ex-poll-answers">
        <template v-for="(option, index) in options">
          <poll-answer :key="option.id" :index="index + 1" :data="option" />
        </template>
      </div>
      <word-cloud
        v-if="type === 'wordCloud'"
        :overlayMode="options.withBgImage"
        :textColor="wordCloudData.textColor"
        >
      </word-cloud>
<!--      <questions-answer-->
<!--        v-if="type === 'qa'"-->
<!--        :qaData="qaData"-->
<!--        :textColor="qaData.textColor"-->
<!--        :overlayMode="pollOptions.withBgImage">-->
<!--      </questions-answer>-->
    </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import PollAnswer from '../poll-answer';
import WordCloud from '../word-cloud';
// import QuestionsAnswer from '../qa';

export default {
  name: 'poll',
  components: {
    PollAnswer,
    WordCloud,
    // QuestionsAnswer
  },
  computed: {
    ...mapGetters([
      'backgroundColor',
      'fontColor',
      'fontFamily'
    ]),
    ...mapState({
      options: (state) => state.poll.options,
      question: (state) => state.poll.question,
      type: (state) => state.poll.pollType,
      presentationBackground: (state) => state.poll.presentationBackground,
      wordCloudData: (state) => state.poll.wordCloudData
    })
  }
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
  display: flex;
  flex-direction: column;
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
}
</style>
