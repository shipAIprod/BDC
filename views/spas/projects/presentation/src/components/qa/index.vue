<template>
  <div
    class="ex-qa">
    <transition-group name="slidein">
      <template v-for="(answer, index) in qaData">
        <ex-comment
          v-bind:key="index"
          :message="answer.message"
          :user="answer.user"
          :bgColor="answer.color"
        >
        </ex-comment>
      </template>
    </transition-group>
  </div>
</template>


<script>
import ExComment from '../ex-comment/';
import {  mapGetters } from 'vuex';

export default {
  name: 'questions-answer',
  computed: {
    ...mapGetters([
      'fontColor',
      'fontFamily'
    ]),
    ...mapGetters('poll', [
      'qaData'
    ])
  },
  components: { ExComment }
};
</script>

<style lang="scss" scoped>
.ex-qa {
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2
;
}
.slidein-enter-active {
  transition: .5s cubic-bezier(0.230, 1.000, 0.320, 1.000);
}
.slidein-enter {
  opacity: 0;
}
</style>
