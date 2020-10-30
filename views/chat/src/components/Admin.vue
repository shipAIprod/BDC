<template>
  <section>
    <h5>ADMIN</h5>

    <ul>
      <li>uuid: {{userUuid}}</li>
      <li>group: {{channelGroup}}</li>
    </ul>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'Admin',
  computed: {
    ...mapState([
      'userUuid',
      'channelGroup'
    ])
  }
}
</script>

<style scoped lang="scss">
section {
  position: fixed;
  top: 0;
  right: 0;
  width: 200px;
  padding: 0 12px 12px;
  background: rgba(0,0,0,0.2);
  border-radius: 0 0 0 8px;
  z-index: 100;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
