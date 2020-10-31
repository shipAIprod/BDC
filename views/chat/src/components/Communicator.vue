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
section {
  padding: 0 20px 0 20px;
  box-sizing: border-box;
  background: #fff;
}

input {
  display: block;
  background: #fff;
  border: 1px solid #c8cbd2;
  font-size: 16px;
  font-family: "Poppins";
  -webkit-box-shadow: 0px 6px 12px 0px rgba(95, 103, 109, 0.09);
  box-shadow: var(--input-box-shadow);
  border-radius: 4px;
  display: block;
  width: 100%;
  padding: 12px 15px;
  font-size: 16px;
  height: 40px;
  line-height: 1;
  box-sizing: border-box;
  transition: box-shadow .25s ease-out, 
    border-color .2s;

  &::placeholder,
  &::-webkit-input-placeholder, 
  :-ms-input-placeholder {
    color: rgb(47,49,56);
  }

  &:focus {
    outline: none;
    border: 1px solid #929aad;
  }
}

button {
  display: none;
}
</style>
