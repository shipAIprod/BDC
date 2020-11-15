<template>
  <div class="message">
    <div class="sidebar">
      <Avatar :name="sender.name" :image="sender.avatar" />
    </div>
    <div class="main">
      <div class="name">
        <a ref="text" @click="openContactCard">{{sender.name}}</a>
        <div ref="tooltip"></div>
        <span class="time">{{time/10000 | moment('h:mm A')}}</span>
      </div>
      <p v-html="text" v-linkified></p>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex';

import Avatar from '@/components/Avatar';

export default {
  name: 'Message',
  components: {
    Avatar
  }, 
  props: [
    'sender',
    'text',
    'time'
  ],
  methods: {
    ...mapActions([
      'showContactCard'
    ]),
    openContactCard(e) {
      e.preventDefault();
      this.showContactCard({
        user: this.sender,
        el: this.$refs.tooltip
      });
    },
    positionCard() {
      const tooltipEl = this.$refs.tooltip;
      const buffer = 67;
      const browserHeight = window.innerHeight;
      const textTop = this.$refs.text.getBoundingClientRect().top - 22;
      const tooltipHeight = this.$refs.tooltip.clientHeight;

      if(textTop + tooltipHeight > browserHeight - buffer) {
        tooltipEl.style.top = `${browserHeight - tooltipHeight - buffer}px`;
      } else if(textTop < buffer) {
        tooltipEl.style.top = `${buffer}px`;
      } else {
        tooltipEl.style.top = `${textTop}px`;
      }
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

  &:hover {
    background: rgba(234, 235, 239, 0.5);   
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

  a {
    color: rgba(47, 49, 56, 1);
    cursor: pointer;

    &:hover {
      text-decoration: underline;
      opacity: 1;
    }
  }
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
