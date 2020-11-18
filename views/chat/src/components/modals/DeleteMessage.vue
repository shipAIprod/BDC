<template>
  <modal name="deleteMessage">
    <div class="head">
      <div class="title">
        <h6>Delete Message</h6>
      </div>
      <div class="actions">
        <button @click="hide">
          <fa-icon
            :icon="['fas', 'trash']"
            size="sm"
          />
        </button>
      </div>
    </div>
    <div class="body">
      <p>Are you sure you want to delete this message? This cannot be undone.</p>
      <p>{{messageId}} {{channelId}}</p>
    </div>
    <div class="foot">
      <button @click="hide">Cancel</button>
      <button class="error" @click="deleteMessage">Delete</button>
    </div>
  </modal>
</template>

<script>
export default {
  name: 'DeleteMessageModal',
  props: [
    'messageId',
    'channelId'
  ],
  methods: {
    show() {
      this.$modal.show('deleteMessage');
    },
    hide() {
      this.$modal.hide('deleteMessage');
    },
    deleteMessage() {
      console.log(this.messageId, this.channelId);
    }
  },
  mount() {
    this.show()
  }
}
</script>
