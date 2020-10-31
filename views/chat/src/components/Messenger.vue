<template>
  <section>
    <div class="history">
      <History />
    </div>
    <div class="communicator">
      <Communicator />
    </div>
  </section>
</template>

<script>
import History from '@/components/History.vue';
import Communicator from '@/components/Communicator.vue';

export default {
  name: 'Messenger',
  components: {
    History,
    Communicator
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
  bottom: 0;
}

.communicator {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 16px;
  height: 60px;
  z-index: 1;
}
</style>
