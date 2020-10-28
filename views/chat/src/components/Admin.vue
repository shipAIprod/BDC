<template>
  <section>
    <h5>ADMIN</h5>

    <ul>
      <li>uuid: {{userUuid}}</li>
      <li>group: {{channelGroup}}</li>
      <li>channels:<br /><code>{{channels}}</code></li>
    </ul>

    Add Channel
    <form
      @submit="updateChannel"
    >
      <input v-model="channelId" />
      <br />
      <input type="radio" id="adminChannelAdd" :value="true" v-model="add">
      <label for="adminChannelAdd">Add</label>
      <input type="radio" id="adminChannelRemove" :value="false" v-model="add">
      <label for="adminChannelRemove">Remove</label>
      <br />
      <button type="submit">Submit</button>
    </form>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'Admin',
  data() {
    return {
      channelId: '',
      add: true
    }
  },
  computed: {
    ...mapState([
      'userUuid',
      'channelGroup',
      'channels'
    ])
  },
  methods: {
    ...mapActions([
      'addChannel',
      'removeChannel'
    ]),
    updateChannel(e) {
      e.stopPropagation();
      e.preventDefault();

      this.add && this.addChannel(this.channelId);
      !this.add && this.removeChannel(this.channelId);
    }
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
