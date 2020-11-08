<template>
  <section>
    <form
      id="communicatorForm"
      @submit="submit"
    >
      <input 
        ref="input"
        v-model="message"
        :placeholder="placeholder"
        @keyup="keyUp"
      />
      <button type="submit">Submit</button>
    </form>
    <div class="typing">{{whoIsTyping}}</div>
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
    placeholder() {
      if(this.activeUser && this.activeUser.channelId === this.activeChannel.id) {
        return 'Take a note...';
      }
      return `Message ${this.activeChannel.name.toLowerCase()}...`;
    },
    whoIsTyping() {
      const users = this.activeChannel.typingUsers.filter((user) => {
        return user.uuid !== this.activeUser.uuid;
      }); 
      if(users.length === 0) {
        return '';
      }
      let text = users.map(({ name }) => name).slice(0,2).join(users.length > 2 ? ', ' : ' and ');
      text += users.length > 2 ? ` and ${users.length - 2} other${users.length - 2 > 1 ? 's' : ''}` : '';
      text += ` ${users.length > 1 ? 'are' : 'is'}`;
      text += ' typing...';
      return text;
    },
    ...mapState([
      'channels',
      'activeUser',
      'activeChannel',
      'channelGroup'
    ])
  },
  watch: {
    activeChannel(activeChannel) {
      if(activeChannel) {
        this.$refs.input.focus();
      }
    }
  },
  methods: {
    ...mapActions([
      'sendMessage',
      'stopTyping',
      'startTyping'
    ]),
    keyUp() {
      if(this.message.length === 0) {
        return this.stopTyping();
      }

      this.startTyping();
    },
    submit(e) {
      e.stopPropagation();
      e.preventDefault();
      if(this.message.length === 0) {
        return;
      }

      this.sendMessage(this.message);
      this.message = '';
    }
  }
}
</script>

<style scoped lang="scss">
section {
  padding: 0 0 0 20px;
  box-sizing: border-box;
  background: #fff;

  @media only screen and (max-width: 768px) {
    padding-left: 16px;
  }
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
  box-sizing: border-box;
  transition: box-shadow .25s ease-out, 
    border-color .2s;

  @media only screen and (max-width: 768px) {
    padding-left: 10px;
    padding-right: 10px;
  }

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

.typing {
  font-size: 9px;
  font-style: italic;
  line-height: 1;
  margin: 5px 16px;

  @media only screen and (max-width: 768px) {
    margin-left: 12px;
    margin-right: 12px;
  }
}
</style>
