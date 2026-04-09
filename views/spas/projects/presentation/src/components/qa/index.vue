<template>
  <div
    class="ex-qa">
    <div v-if="!qaData || !qaData.length" class="ex-qa-empty">
      <p>No responses yet</p>
    </div>
    <transition-group v-else name="slidein">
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
import { mapGetters } from 'vuex';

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
  z-index: 2;
}
.ex-qa-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-height: 120px;
  p {
    font-size: 1.1rem;
    color: #999;
    font-style: italic;
  }
}
.slidein-enter-active {
  transition: .5s cubic-bezier(0.230, 1.000, 0.320, 1.000);
}
.slidein-enter {
  opacity: 0;
}
</style>
