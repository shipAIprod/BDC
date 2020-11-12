<template>
  <div class="message">
    <div class="sidebar">
      <Avatar :name="sender.name" :image="sender.avatar" />
    </div>
    <div class="main">
      <div class="name">
        {{sender.name}}<span class="time">{{time/10000 | moment('h:mm A')}}</span>
      </div>
      <p v-html="text" v-linkified></p>
    </div>
    <div class="bar">
      <div class="v-align" :class="{ 'admin-controls': isAdmin}">
        <div class="item">
          <button type="button" @click="deleteMessage">
            <fa-icon
                :icon="['fas', 'trash']"
                size="md"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Avatar from '@/components/Avatar';
import {
  mapActions,
  mapMutations,
  mapState
} from 'vuex';

export default {
  name: 'Message',
  components: {
    Avatar
  },
  props: [
    'sender',
    'text',
    'channelId',
    'time'
  ],
  computed: {
    ...mapMutations([
      'showDeleteModal'
    ]),
    ...mapState([
      'isAdmin'
    ])
  },
  methods: {
    ...mapActions([
      'removeMessage'
    ]),
    openDeleteModal() {
      this.showDeleteModal(true);
    },
    deleteMessage() {
      this.removeMessage({ messageId: this.time, channelId: this.channelId });
    }
  }
}
</script>

<style scoped lang="scss">
.message {
  display: table;
  width: 100%;
  padding: 10px 12px 12px;
  border-radius: 8px;
  box-sizing: border-box;
  margin: 2px 0;
  transition: background 250ms ease-out;

  @media only screen and (max-width: 768px) {
    padding-left: 10px;
    padding-right: 10px;
  }

  .bar {
    position: absolute;
    right: 30px;
  }
  .v-align {
    display: none;
    height: 100%;
    .item {
      display: table-cell;
      vertical-align: middle;
    }
    button {
      width: 30px;
      height: 30px;
      border-radius: 4px;
      border: 0;
      padding: 0;
      background: none;
      color: rgba(47, 49, 56, 0.6);
      cursor: pointer;
      transition: background 250ms ease-out,
      color 250ms ease-out;
      font-size: 1rem;

      &:focus {
        outline: none;
        border: 1px solid #929aad;
      }

      &:hover {
        background: rgba(234, 235, 239, 0.5);
        color: rgb(47, 49, 56);
      }
    }
  }

  &:hover {
    background: rgba(234, 235, 239, 0.5);
    .v-align.admin-controls {
      display: table;
    }
  }
}

.sidebar {
  width: 1px;
  display: table-cell;
}

.main {
  padding: 10px 0 0 12px;
  display: table-cell;
  vertical-align: top;
}

.name {
  font-size: 12.8px;
  line-height: 1;
  color: rgba(47, 49, 56, 1);
  margin: 0;
  font-weight: bold;
}

.time {
  color: rgba(47, 49, 56, 0.35);
  padding: 0 0 0 8px;
  font-weight: normal;
}

p {
  margin: 8px 0 0 0;
  font-size: 16px;
  word-break: break-word;

  ::v-deep a {
    word-break: break-all;
  }
}
</style>
