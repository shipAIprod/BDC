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
        <div class="banner" v-if="activeChannel.banner">
          <img ref="banner" :src="activeChannel.banner" />
        </div>
        <div class="actions">
          <button @click="call()">
            <fa-icon 
              :icon="['fas', 'phone']" 
              size="2x"
            />
          </button>
        </div>
      </div>
    </div>
    
    <div class="pinned" v-if="pinnedMessages">
      <ul>
        <li 
          v-for="pinnedMessage in pinnedMessages"
          :key="pinnedMessage.actionId"
          :style="{}"
        >
          <span>{{pinnedMessage.value}}</span>
          <span>
            <button @click="clearPin(pinnedMessage.actionId)">
              <fa-icon
                :icon="['fas', 'eye-slash']"  
                size="lg"
              />
            </button>
          </span>
        </li>
      </ul>
    </div>

    <div class="load-error" v-if="activeChannel.error">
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

    <div class="camera" v-if="identity">
      <div class="participant" :data-identity="identity" :id="sid">
        <audio autoplay style="opacity: 0"></audio>
        <video autoplay muted playsinline style="opacity: 0"></video>
      </div>
    </div>

    <virtual-list
      v-if="activeChannel.messages.length > 0"
      class="messages"
      ref="vsl"
      :data-key="'id'"
      :data-sources="groupDays"
      :data-component="messageVirtualItem"
      :estimate-size="78"
      :keeps="25"
      :start="10000"
      @totop="loadNextPage"
      @scroll="onScroll"
      @tobottom="stickToBottom"
    />
    <div class="fetching" v-if="fetching">
      <div class="content">
        <div class="inner">
          <Notification 
            message="Loading Messages..."
            :icon="['fas', 'spinner']" 
            type="info"
          />
        </div>
      </div>
      <div class="spacer"></div>
    </div>
    <div class="notifications" v-if="!activeChannel.sticky && activeChannel.notificationCount > 0">
      <div class="content">
        <div class="inner" @click="scrollToBotton">
          <Notification 
            :message="`${activeChannel.notificationCount} New Message${activeChannel.notificationCount > 1 ? 's' : ''}`"
            :icon="['fas', 'envelope']"
            type="info"
          />
        </div>
      </div>
      <div class="spacer"></div>
    </div>
    <p v-if="activeChannel.init && activeChannel.messages.length === 0" class="empty">{{emptyText}}</p>
  </section>
</template>

<script>
import { mapActions, mapGetters, mapMutations, mapState } from 'vuex';
import VirtualList from 'vue-virtual-scroll-list';
import { connect } from 'twilio-video';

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
      scrollLoaded: false,
      processing: false,
      fetching: false,
      sticky: true,
      identity: null,
      sid: null
    }
  },
  computed: {
    pinnedMessages() {
      return this.activeChannel.actions
        .filter((action) => action.type === 'pin')
        .filter((action) => !this.clearedPins.includes(action.actionId));
    },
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
      let lastDay = null;
      const messages = [];
      this.activeChannel.messages.forEach((message) => {
        const currentDay = this.$moment(message.id/10000).format('YYYY-MM-DD');
        if (lastDay !== currentDay) {
          lastDay = currentDay;
          message.showDay = true;
        } else {
          message.showDay = false;
        }
        messages.push(message);
      });
      messages[messages.length-1].lastDay = true;
      return messages;
    },
    ...mapGetters([
      'visualSettings',
      'videoConnectOptions'
    ]),
    ...mapState([
      'activeChannel',
      'activeUser',
      'clearedPins',
      'videoToken',
      'mediaDevices'
    ])
  },
  methods: {
    setupParticipantContainer(participant, room) {
      const { identity, sid } = participant;
      this.sid = sid;
      this.identity = identity;

      // Toggle the pinning of the active Participant's video.
      // $container.on('click', () => {
      //   if (activeParticipant === participant && isActiveParticipantPinned) {
      //     // Unpin the RemoteParticipant and update the current active Participant.
      //     setVideoPriority(participant, null);
      //     isActiveParticipantPinned = false;
      //     setCurrentActiveParticipant(room);
      //   } else {
      //     // Pin the RemoteParticipant as the active Participant.
      //     if (isActiveParticipantPinned) {
      //       setVideoPriority(activeParticipant, null);
      //     }
      //     setVideoPriority(participant, 'high');
      //     isActiveParticipantPinned = true;
      //     setActiveParticipant(participant);
      //   }
      // });

      // Add the Participant's container to the DOM.
      // $participants.append($container);
    },
    participantConnected(participant, room) {
      // Set up the Participant's media container.
      this.setupParticipantContainer(participant, room);

      // Handle the TrackPublications already published by the Participant.
      // participant.tracks.forEach(publication => {
      //   trackPublished(publication, participant);
      // });

      // Handle theTrackPublications that will be published by the Participant later.
      // participant.on('trackPublished', publication => {
      //   trackPublished(publication, participant);
      // });
    },
    clear(actionId) {
      this.clearPin(actionId);
    },
    back() {
      this.setSidebarOpen(true);
    },
    async call() {
      console.log(this.videoConnectOptions);
      try {
        const room = await connect(this.videoToken, this.videoConnectOptions);
        console.log(room);

        this.participantConnected(room.localParticipant, room);
      } catch (e) {
        console.log(e);
      }
    },
    async loadNextPage() {
      if (this.fetching || this.activeChannel.doneFetching) {
        return;
      }

      this.setChannelSticky({
        channelId: this.activeChannel.id,
        isSticky: false
      });
      this.fetching = true;
      const oldLength = this.activeChannel.messages.length;
      await this.addChannelMessagesPage(this.activeChannel.id);

      this.$nextTick(() => {
        const newLength = this.activeChannel.messages.length;
        if (this.$refs.vsl) {
          this.$refs.vsl.scrollToIndex(newLength - oldLength);
        }
        this.fetching = false;
      });
    },
    scrollToBotton() {
      if (this.$refs.vsl) {
        this.$refs.vsl.scrollToBottom();
      }
    },
    onScroll() {
      if (this.activeChannel.sticky) {
        this.setChannelSticky({
          channelId: this.activeChannel.id,
          isSticky: false
        });
      }
    },
    stickToBottom() {
      this.setChannelSticky({
        channelId: this.activeChannel.id,
        isSticky: true
      });
    },
    async reload() {
      this.processing = true;
      await this.addChannelMessagesPage(this.activeChannel.id);
      this.processing = false;
    },
    ...mapMutations([
      'setSidebarOpen',
      'setChannelSticky',
      'clearPin'
    ]),
    ...mapActions([
      'addChannelMessagesPage'
    ])
  },
  watch: {
    activeChannel() {
      this.fetching = true;
      if (this.$refs.vsl) {
        this.$refs.vsl.scrollToBottom();
      }
      this.fetching = false;
    }
  },
  updated() {
    if (this.$refs.vsl && this.activeChannel.sticky) {
      this.$refs.vsl.scrollToBottom();
    }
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
    width: 99%;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;

    font-size: 13.6px;
    font-weight: bold;
    margin: 0;
  }

  .banner {
    display: table-cell;
    vertical-align: middle;
    font-size: 0;

    img {
      height: 32px;
    }
  }

  .actions {
    display: table-cell;
    vertical-align: middle;
    font-size: 0;

    button {
      border: 0;
      width: 33px;
      height: 33px;
      background: #fff;
      border-radius: 8px;
      font-size: 8px;
      cursor: pointer;
      background: rgba(234, 235, 239, 0.5);

      &:hover {
        background: #eaebef;
      }
    }
  }
}

.messages {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 0;
  max-height: calc(100% - 54px);
  box-sizing: border-box;
  overflow-y: scroll;
  padding: 20px 20px 0;
  transition: opacity 250ms ease-out;

  @media only screen and (max-width: 768px) {
    padding-left: 16px;
    padding-right: 16px;
  }
}

.pinned {
  position: absolute;
  left: 0;
  right: 0;
  top: 54px;
  z-index: 2;

  ul {
    margin: 10px 30px 0 20px;
    padding: 0;

    @media only screen and (max-width: 768px) {
      margin-left: 16px;
      margin-right: 16px;
    }

    li {
      display: table;
      width: 100%;
      list-style: none;
      padding: 10px 12px 12px;
      border-radius: 8px;
      box-sizing: border-box;
      box-shadow: 0 3px 7px rgb(60 40 40 / 7%);
      background: #d3eaec;
      border: 1px solid #c6dcde;
      margin: 10px 0 0 0;

      &:first-child {
        margin-top: 0;
      }
         
      > * {
        display: table-cell;
        vertical-align: middle;
      }

      span {

        &:last-child {
          padding: 0 0 0 10px;
          width: 1%;
          vertical-align: top;
        }
      }

      button {
        width: 30px;
        height: 30px;
        border-radius: 4px;
        font-size: 11.7px;
        border: 0;
        padding: 0;
        cursor: pointer;
        color: rgba(47, 49, 56, 0.6);
        background: none;
        
        transition: color 250ms ease-out,
          background 250ms ease-out;

        &:hover {
          background: none;
          color: #2f3138;
        }
      }
    }
  }
}

p.empty {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  font-size: 16px;
  padding: 0 34px;
  display: block;

  @media only screen and (max-width: 768px) {
    padding-left: 27px;
    padding-right: 27px;
  }
}

.fetching,
.notifications {
  position: absolute;
  display: flex;
  top: 64px;
  left: 34px;
  right: 34px;
  z-index: 10;
  text-align: center;
  padding: 10px 0;

  @media only screen and (max-width: 768px) {
    left: 27px;
    right: 27px;
  }

  .content {
    flex: 1;

    > .inner {
      display: inline-block;
      border-radius: 4px;
      background: #fff;
      cursor: pointer;
    }
  }

  .spacer {
    flex: 0 0 auto;
    opacity: 0;
    font-size: 0;
    height: 30px;
    scrollbar-color: rgba(0,0,0,0) rgba(0,0,0,0);
    position: relative;
    overflow-y: scroll;

    @media only screen and (max-width: 768px) {
      display: none;
    }
  }
}

.notifications {
  bottom: 41px;
  top: auto;
  height: 0;
}

.load-error {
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
