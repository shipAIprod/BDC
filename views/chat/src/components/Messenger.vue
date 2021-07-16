<template>
  <section>
    <div class="history">
      <History />
    </div>
    <div class="communicator">
      <div class="inner" :style="{ backgroundColor: visualSettings.bodyBackgroundColor }">
        <Communicator />
      </div>
      <div class="spacer"></div>
    </div>
  </section>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';

import History from '@/components/History';
import Communicator from '@/components/Communicator';

export default {
  name: 'Messenger',
  components: {
    History,
    Communicator
  },
  computed: {
    ...mapGetters([
      'visualSettings'
    ])
  },
  methods: {
    ...mapActions([
      'getVideoToken'
    ])
  },
  mounted() {
    this.getVideoToken();
  }
}
</script>

<style scoped lang="scss">
section {
  position: relative;
  width: 100%;
  height: 100%;
}

.history {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 60px;
}

.communicator {
  position: absolute;
  display: flex;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0 0 0 0;
  height: 60px;
  z-index: 1;

  > .inner {
    flex: 1;
    padding: 0 20px 0 0;
    width: 100%;
    background: #fff;

    @media only screen and (max-width: 768px) {
      padding-right: 16px;
    }
  }

  .spacer {
    flex: 0 0 auto;
    opacity: 0;
    font-size: 0;
    height: 30px;
    scrollbar-color: rgba(0,0,0,0) rgba(0,0,0,0);
    position: relative;
    overflow-y: scroll;

    @media only screen and (max-width: 768px) {
      display: none;
    }
  }
}
</style>
