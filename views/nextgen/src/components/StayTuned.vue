<template>
  <section>
    <iframe :src="getStayTunedLink" width="100%" height="100%" frameborder="0"></iframe>
  </section>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'StayTuned',
  props: {
  },
  computed: {
    ...mapGetters(['getStayTunedLink'])
  }
}
</script>

<style scoped lang="scss">
section {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
}

iframe {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
</style>
