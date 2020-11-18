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
      <p>{{messageId}} {{channelId}}</p>
    </div>
    <div class="foot">
      <button @click="$emit('close')">Cancel</button>
      <button class="error" @click="deleteMessage">Delete</button>
    </div>
  </section>
</template>

<script>
export default {
  name: 'DeleteMessageModal',
  props: [
    'messageId',
    'channelId'
  ],
  methods: {
    deleteMessage() {
      console.log(this.messageId, this.channelId);
    }
  }
}
</script>
