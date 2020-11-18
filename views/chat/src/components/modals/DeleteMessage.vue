<template>
  <section>
    <div class="head">
      <div class="title">
        <h6>Delete Message</h6>
      </div>
      <div class="actions">
        <button @click="$emit('close')">
          <fa-icon
            :icon="['fas', 'trash']"
            size="sm"
          />
        </button>
      </div>
    </div>
    <div class="body">
      <p>Are you sure you want to delete this message? This cannot be undone.</p>
    </div>
    <div class="foot">
      <button @click="$emit('close')">Cancel</button>
      <button class="error" @click="deleteMessage">Delete</button>
    </div>
  </section>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'DeleteMessageModal',
  props: [
    'messageId',
    'channelId'
  ],
  methods: {
    ...mapActions([
      'removeMessage'
    ]),
    async deleteMessage() {
      await this.removeMessage({ 
        messageId: this.messageId,
        channelId: this.channelId
      });
      this.$notify({
        group: 'app',
        type: 'success',
        title: 'Message Deletion',
        text: 'The message has been successfully deleted.'
      });
      this.$emit('close');
    }
  }
}
</script>

<style scoped lang="scss">
section {
  font-family: Poppins, Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.head {
  display: table;
  width: 100%;
  padding: 0 0 20px 0;

  .title {
    display: table-cell;
    vertical-align: middle;

    > * {
      margin: 0;
    }
  }

  .actions {
    width: 1px;
    display: table-cell;
  }
}

h6 {
  font-size: 13.6px;
}

p {
  font-size: 16px;
}
</style>
