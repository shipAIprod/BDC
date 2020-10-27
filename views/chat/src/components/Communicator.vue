<template>
  <section>
    <form
      id="communicatorForm"
      @submit="submit"
    >
      <input v-model="message" />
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
    }
  }
}
</script>

<style scoped lang="scss">

</style>
