<template>
    <div 
      class="ex-poll"
      :class="{
        'ex-poll-overlay': true
      }"
      :style="{
        color: '#102037',
        backgroundColor: '#FDC734',
        backgroundImage: `url(${require(`@/assets/img/fjord.jpg`)})`
      }">
        <div class="ex-poll-head">
          <h2>{{ question }}</h2>
        </div>
        <div class="ex-poll-answers">
          <template v-for="(option, index) in options">
            <poll-answer :key="option.id" :index="index + 1" :data="option" />
          </template>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import PollAnswer from '../poll-answer';

export default {
  name: 'poll',
  components: { PollAnswer },
  computed: {
    ...mapState({
      options: state => state.poll.options,
      question: state => state.poll.question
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
