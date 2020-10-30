<template>
  <div class="message">
    <div class="sidebar">
      <div class="img">
        <Avatar :name="sender.name" />
      </div>
    </div>
    <div class="main">
      <div class="name">
        X{{sender.name}}<span class="time">{{formattedTime}}</span>
      </div>
      <p>{{text}}</p>
    </div>
  </div>
</template>

<script>
import Avatar from '@/components/Avatar.vue';

export default {
  name: 'Message',
  components: {
    Avatar
  },
  computed: {
    formattedTime() {
      const date = new Date(this.time/10000);
      const displayHours = date.getHours();
      const amPm = (displayHours/12 > 1) ? 'pm' : 'am';
      return `${displayHours%12}:${date.getMinutes()}${amPm}`;
    }
  },
  props: [
    'sender',
    'text',
    'time'
  ]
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

  &:hover {
    background: rgba(234, 235, 239, 0.5);   
  }
}

.sidebar {
  width: 1px;
  display: table-cell;
}

.main {
  padding: 8px 0 0 12px;
  display: table-cell;
  vertical-align: top;
}

.name {
  font-size: 12.8px;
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
}
</style>
