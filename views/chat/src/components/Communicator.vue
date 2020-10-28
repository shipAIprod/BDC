<template>
  <section>
    <form
      id="communicatorForm"
      @submit="submit"
    >
      <input v-model="message" :placeholder="`Message ${activeChannel.name.toLowerCase()}...`" />
      <button type="submit">Submit</button>
    </form>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'Communicator',
  data() {
    return {
      message: ''
    }
  },
  computed: {
    ...mapState([
      'channels',
      'activeChannel',
      'channelGroup'
    ])
  },
  methods: {
    ...mapActions([
      'sendMessage'
    ]),
    submit(e) {
      e.stopPropagation();
      e.preventDefault();

      this.sendMessage(this.message);
      this.message = '';
    }
  }
}
</script>

<style scoped lang="scss">

</style>
