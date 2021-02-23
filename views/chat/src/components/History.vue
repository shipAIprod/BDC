<template>
  <section>
    <div class="header" :style="{
      borderTopColor: visualSettings.channelHeaderBackgroundColor,
      borderTopWidth: visualSettings.channelHeaderBorderWidth,
      borderBottomColor: visualSettings.channelHeaderBorderColor, 
      borderBottomWidth: visualSettings.channelHeaderBorderWidth,
      backgroundColor: visualSettings.channelHeaderBackgroundColor
    }">
      <div class="v-align">
        <div class="close">
          <button @click="back()">
            <fa-icon 
              :icon="['fas', 'angle-left']" 
              size="2x"
            />
          </button>
        </div>
        <div class="label" :style="{ color: visualSettings.channelHeaderLabelColor }">{{activeChannel.name}}</div>
      </div>
    </div>
    
    <div class="error" v-if="activeChannel.error">
      <div class="v-align">
        <div class="inner">
          <div class="notification">
            <Notification
              :message="'Unable to load messages'"
              :icon="['fas', 'exclamation-circle']"
              type="info"
            />
          </div>
          <button @click="reload" :disabled="processing">
            <span class="spinner" v-if="processing">
              <fa-icon
                icon="spinner" 
                size="1x"
                :spin="true"
              />
            </span>
            Retry
          </button>
        </div>
      </div>
    </div>

    <div class="messages">
      <!-- <div 
        class="day"
        v-for="(day, key) in groupDays" :key="key"
      > 
        <div class="divider">
          <div class="wrap" :style="{ backgroundColor: visualSettings.bodyBackgroundColor }">
            <span>{{formattedDate(key)}}</span>
          </div>
          <div class="line"></div>
        </div>

        <Message
          v-for="(message, index) in day" :key="index"
          :text="message.text"
          :attachment="message.attachment"
          :time="message.id"
          :sender="message.sender"
          :channelId="message.channelId"
        />
      </div> -->
      <virtual-list
        class="list"
        id="messages"
        :data-key="'id'"
        :data-sources="groupDays"
        :data-component="messageVirtualItem"
        :estimate-size="78"
        :keeps="20"
      />
      <p v-if="activeChannel.init && activeChannel.messages.length === 0" class="empty">{{emptyText}}</p>
      <div class="gap"></div>
    </div>
  </section>
</template>

<script>
import { mapActions, mapGetters, mapMutations, mapState } from 'vuex';
import VirtualList from 'vue-virtual-scroll-list';

import Notification from '@/components/Notification';
import MessageVirtualItem from '@/components/MessageVirtualItem';

export default {
  name: 'History',
  components: {
    'virtual-list': VirtualList,
    Notification
  },
  data() {
    return {
      messageVirtualItem: MessageVirtualItem,
      processing: false
    }
  },
  computed: {
    emptyText() {
      switch(this.activeChannel.type) {
        case 'direct':
          return (this.activeChannel.id === this.activeUser.channelId)
            ? 'This is your private channel. Only you can see these notes.'
            : `This is the very beginning of your direct message history with ${this.activeChannel.name}...`;
        case 'group':
          return `Be the first to send a message to the ${this.activeChannel.name} group...`;
      }
      return '';
    },
    groupDays() {
      const lastDay = null;
      this.activeChannel.messages.forEach((message) => {
        const currentDay = this.$moment(message.id/10000).format('YYYY-MM-DD');
        if (lastDay !== currentDay) {
          lastDay = currentDay;
          message.showDay = true;
        }
      });
      this.activeChannel.messages[this.activeChannel.messages.length-1].lastDay = true;

      return this.activeChannel.messages;
    },
    ...mapGetters([
      'visualSettings'
    ]),
    ...mapState([
      'activeChannel',
      'activeUser'
    ])
  },
  methods: {
    back() {
      this.setSidebarOpen(true);
    },
    // formattedDate(key) {
    //   const date = this.$moment(key);
    //   switch(this.diffDays(date)) {
    //     case 0:
    //       return 'Today';
    //     case 1:
    //       return 'Yesterday';
    //     default:
    //       return date.format('dddd, MMMM Do');
    //   }
    // },
    // diffDays(date) {
    //   return this.$moment(new Date(),'HH').diff(date, 'days');
    // },
    scroll() {
      const el = document.getElementById('messages');
      el.scrollTop = el.scrollHeight;
    },
    async reload() {
      this.processing = true;
      await this.initChannelMessages(this.activeChannel.id);
      this.processing = false;
    },
    ...mapMutations([
      'setSidebarOpen'
    ]),
    ...mapActions([
      'initChannelMessages'
    ])
  },
  updated() {
    this.scroll();
  }
}
</script>

<style scoped lang="scss">
section {
  position: relative;
  width: 100%;
  height: 100%;
}

.header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 54px;
  width: 100%;
  box-sizing: border-box;
  padding: 0 32px;
  border-top: 1px solid #fff;
  border-bottom: 1px solid #eaebef;

  @media only screen and (max-width: 768px) {
    padding-left: 12px;
    padding-right: 12px;
  }

  > .v-align {
    display: table;
    width: 100%;
    height: 100%;
  }

  h5 {
    font-size: 13.6px;
    margin: 0;
  }

  .close {
    display: none;
    vertical-align: middle;
    padding: 0 10px 0 0;
    width: 1px;

    button {
      border: 0;
      width: 33px;
      height: 33px;
      background: #fff;
      border-radius: 8px;
      cursor: pointer;
      background: rgba(234, 235, 239, 0.5);   

      &:hover {
        background: #eaebef;
      }
    }

    @media only screen and (max-width: 768px) {
      display: table-cell;
    }
  }

  .label {
    display: table-cell;
    vertical-align: middle;
    max-width: 0;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;

    font-size: 13.6px;
    font-weight: bold;
    margin: 0;
  }
}

.messages {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  top: 54px;
  padding: 0;
  // max-height: calc(100% - 54px);
  box-sizing: border-box;
  display: flex;
  flex-flow: column;
  align-items: stretch;

  .list {
    flex: 1 1 auto;
    overflow-y: scroll;
    height: 100px;
    padding: 20px 20px 0;

    @media only screen and (max-width: 768px) {
      padding-left: 16px;
      padding-right: 16px;
    }
  }
}

// .divider {
//   position: relative;
//   text-align: center;
//   margin: -15px 0;

//   .wrap {
//     position: relative;
//     display: inline-block;
//     border-radius: 25.5px;
//     background: #fff;
//     padding: 9px 10px;
//     z-index: 1;
//   }

//   span {
//     font-size: 13.6px;
//     line-height: 1.3;
//     display: inline-block;
//     height: 33px;
//     box-sizing: border-box;
//     color: rgba(0,0,0,0.3);
//     border: 1px solid rgba(0,0,0,0.1);
//     padding: 6px 14px;
//     border-radius: 16.5px;
//   }

//   .line {
//     position: absolute; 
//     width: 100%;
//     top: 50%;
//     height: 1px;
//     background: rgba(0,0,0,0.1);
//   }
// }

.gap {
  height: 5px;
}

p.empty {
  font-size: 16px;
  padding: 0 16px;
  display: block;

  @media only screen and (max-width: 768px) {
    padding-left: 12px;
    padding-right: 12px;
  }
}

.error {
  position: absolute;
  top: 0;
  left: 20px;
  right: 20px;
  bottom: 0;

  @media only screen and (max-width: 768px) {
    left: 16px;
    right: 16px;
  }

  > .v-align {
    display: table;
    margin: 0 auto;
    height: 100%;

    > .inner {
      display: table-cell;
      vertical-align: middle;
    }
  }

  .notification {
    display: inline-block;
    margin: -1px 0 0 0;

    @media only screen and (max-width: 768px) {
      display: block;
      margin-top: 0;
    }
  }

  button {
    margin: 0 0 0 10px;
    font-size: 16px;
    font-family: "Poppins";
    text-align: center;
    height: 40px;
    padding: 0 15px;
    color: #fff;
    box-sizing: border-box;
    border-radius: 4px;
    border: 0;
    background: rgb(47, 49, 56);
    opacity: 0.5;
    cursor: pointer;
    transition: opacity 250ms ease-out;

    @media only screen and (max-width: 768px) {
      margin-top: 10px;
      margin-left: 0;
      width: 100%;
    }

    &:hover {
      opacity: 0.7;
    }

    .spinner {
      position: relative;
      left: 0;
      width: 20px;
      margin: 0 0 0 0;

      @media only screen and (max-width: 768px) {
        left: -20px;
        margin-right: -20px;
      }
    }

    &:disabled {
      cursor: default;
    }
  }
}
</style>
