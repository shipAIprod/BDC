<template>
  <div class="message" :class="{ tooltipActive }">
    <div class="sidebar">
      <div @click="openContactCard">
        <Avatar :name="sender.name" :image="sender.avatar" />
      </div>
    </div>
    <div class="main">
      <div class="name">
        <a ref="text" @click="openContactCard">{{sender.name}}</a>
        <div ref="tooltip" tabindex="-1" class="tooltip" @blur="tooltipBlur" :style="tooltipStyle">
          <UserCard :user="sender" />
        </div>
        <div class="overlay"></div>
        <span class="time">{{time/10000 | moment('h:mm A')}}</span>
      </div>
      <p v-html="text" v-linkified></p>
    </div>
  </div>
</template>

<script>
import Avatar from '@/components/Avatar';
import UserCard from '@/components/UserCard';

export default {
  name: 'Message',
  components: {
    Avatar,
    UserCard
  }, 
  props: [
    'sender',
    'text',
    'time'
  ],
  data() {
    return {
      tooltipActive: false,
      tooltipStyle: {}
    }
  },
  methods: {
    tooltipBlur() {
      this.tooltipActive = false;
    },
    openContactCard(e) {
      e.preventDefault();
      this.positionCard();
      this.$refs.tooltip.focus();
      this.tooltipActive = true; 
    },
    positionCard() {
      // const tooltipEl = this.$refs.tooltip;
      const buffer = 67;
      const browserHeight = window.innerHeight;
      const textTop = this.$refs.text.getBoundingClientRect().top - 25;
      const tooltipHeight = this.$refs.tooltip.clientHeight;

      //intentionally not using template bindings to avoid a scroll bug
      if(textTop + tooltipHeight > browserHeight - buffer) {
        // tooltipEl.style.top = `${browserHeight - tooltipHeight - buffer}px`;
        this.tooltipStyle.top = `${browserHeight - tooltipHeight - buffer}px`;
      } else if(textTop < buffer) {
        // tooltipEl.style.top = `${buffer}px`;
        this.tooltipStyle.top = `${buffer}px`;
      } else {
        // tooltipEl.style.top = `${textTop}px`;
        this.tooltipStyle.top = `${textTop}px`;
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

  &.tooltipActive {

    &:hover {
      background: none;
    }
  }
}

.sidebar {
  width: 1px;
  display: table-cell;

  > * {
    cursor: pointer;
  }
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

.tooltip {
  position: fixed;
  display: inline-block;
  top: 0;
  left: -10000px;
  background: #fff;
  padding: 16px;
  border-radius: 5px;
  box-shadow: 0 4px 16px rgba(60, 40, 40, 0.12);
  margin: 0 0 0 8px;
  opacity: 0;
  overflow: hidden;
  box-sizing: border-box;
  width: 300px;
  z-index: 3;
  transition: opacity 750ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  
  &:focus {
    opacity: 1;
    left: auto;
    display: inline-block;
    outline: none;

    @media only screen and (max-width: 768px) {
      right: 16px;
    }

    &+ .overlay {
      display: block;
    }
  }
}

.overlay {
  position: fixed;
  top: 60px;
  left: 250px;
  right: 0;
  bottom: 60px;
  display: none;

  @media only screen and (max-width: 768px) {
    left: 0;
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
