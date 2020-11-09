<template>
  <section>
    <div class="header">
      <div class="close">
        <button @click="back()">
          <fa-icon 
            :icon="['fas', 'angle-left']" 
            size="2x" 
          />
        </button>
      </div>
      <div class="label">
        <h5>{{activeChannel.name}}</h5>
      </div>
    </div>
    
    <div class="messages" id="messages" v-chat-scroll>
      <div 
        class="day"
        v-for="(day, key) in groupDays" :key="key"
      > 
        <div class="divider">
          <div class="wrap">
            <span>{{formattedDate(key)}}</span>
          </div>
          <div class="line"></div>
        </div>

        <Message
          v-for="(message, index) in day" :key="index"
          :text="message.text"
          :time="message.id"  
          :sender="message.sender"
        />
      </div>
      <p v-if="activeChannel.init" class="empty">{{emptyText}}</p>
    </div>
  </section>
</template>

<script>
import { mapMutations, mapState } from 'vuex';

import Message from '@/components/Message';

export default {
  name: 'History',
  components: {
    Message
  },
  computed: {
    emptyText() {
      switch(this.activeChannel.type) {
        case 'direct':
          return (this.activeChannel.id === this.activeUser.channel.id)
            ? 'This is your private channel. Only you can see these notes.'
            : `This is the very beginning of your direct message history with ${this.activeChannel.name}...`;
        case 'group':
          return `Be the first to send a message to the ${this.activeChannel.name} group...`;
      }
      return '';
    },
    groupDays() {
      const days = {};
      this.activeChannel.messages.forEach((message) => {
        const key = this.$moment(message.id/10000).format('YYYY-MM-DD');
        days[key] = days[key] || [];
        days[key].push(message);
      });

      return days;
    },
    ...mapState([
      'activeChannel',
      'activeUser'
    ])
  },
  methods: {
    back() {
      this.setSidebarOpen(true);
    },
    formattedDate(key) {
      const date = this.$moment(key);
      switch(this.diffDays(date)) {
        case 0:
          return 'Today';
        case 1:
          return 'Yesterday';
        default:
          return date.format('dddd, MMMM Do');
      }
    },
    diffDays(date) {
      return this.$moment(new Date(),'HH').diff(date, 'days');
    },
    scroll() {
      const el = document.getElementById('messages');
      el.scrollTop = el.scrollHeight;
    },
    ...mapMutations([
      'setSidebarOpen'
    ])
  },
  updated() {
    this.scroll();
  },
}
</script>

<style scoped lang="scss">
section {
  position: relative;
  width: 100%;
  height: 100%;
}

.header {
  display: table;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  width: 100%;
  box-sizing: border-box;
  padding: 0 32px;
  border-bottom: 1px solid #eaebef;

  @media only screen and (max-width: 768px) {
    padding-left: 12px;
    padding-right: 12px;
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
  }
}

.messages {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20px 20px 0;
  max-height: calc(100% - 60px);
  box-sizing: border-box;
  overflow-y: scroll;
  scrollbar-color:rgba(47, 49, 56, 0.6) rgba(0,0,0,0);

  &::-webkit-scrollbar {
    width: 16x;
  }

  /* Track */
  &::-webkit-scrollbar-track {
    // box-shadow: inset 0 0 6px rgba(0,0,0,0.3); 
    border-radius: 8px;
    background: rgba(255,255,255,0);
  }

  /* Handle */
  &::-webkit-scrollbar-thumb {
    -webkit-border-radius: 10px;
    border-radius: 8px;
    background: rgba(47, 49, 56, 0.6);
    // background: rgba(255,0,0,0.8); 
    // box-shadow: inset 0 0 6px rgba(0,0,0,0.5); 
  }

  &::-webkit-scrollbar-button {
    display: none;
  }

  @media only screen and (max-width: 768px) {
    padding-left: 16px;
    padding-right: 16px;
  }
}

.divider {
  position: relative;
  text-align: center;
  margin: -20px 0;

  .wrap {
    position: relative;
    display: inline-block;
    border-radius: 26.5px;
    background: #fff;
    padding: 10px;
    z-index: 1;
  }

  span {
    font-size: 13.6px;
    line-height: 1.3;
    display: inline-block;
    height: 33px;
    box-sizing: border-box;
    color: rgba(49,47,56,0.4);
    background: #fff;
    border: 1px solid #eaebef;
    padding: 6px 14px;
    border-radius: 16.5px;
  }

  .line {
    position: absolute; 
    width: 100%;
    top: 50%;
    height: 1px;
    background: #eaebef;
  }
}

.gap {
  height: 65px;
}

p.empty {
  font-size: 16px;
  padding: 0 16px;
  display: none;

  @media only screen and (max-width: 768px) {
    padding-left: 12px;
    padding-right: 12px;
  }

  &:first-child {
    display: block;
  }
}
</style>
