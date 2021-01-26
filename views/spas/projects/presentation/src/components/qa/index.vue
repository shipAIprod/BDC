<template>
  <div
    class="ex-qa">
    <transition-group name="slidein">
      <template v-for="(answer, index) in qaData">
        <ex-comment
          v-bind:key="index"
          :message="answer.message"
          :user="answer.user"
          :bgColor="answer.bgColor">
        </ex-comment>
      </template>
    </transition-group>
  </div>
</template>


<script>
import ExComment from '../ex-comment/';

export default {
  name: 'questions-answer',
  props: {
    qaData: {
      type: Array
    },
    overlayMode: {
      type: Boolean
    }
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
