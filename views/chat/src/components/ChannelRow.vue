<template>
  <div 
    class="channel-row"
    @click="setActiveChannelById(channelId)"
    :class="{ 'selected': channelId === (activeChannel || {}).id }"
  >
    <div class="img-col">
      <Avatar :name="name" :image="image" />
    </div>
    <div class="label">
      {{name}}
    </div>
    <div v-if="you" class="you">
      you
    </div>
    <div v-if="notificationCount" class="notification">
      <div class="bulb">
        {{notificationCount}}
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';

import Avatar from '@/components/Avatar';

export default {
  name: 'ChannelRow',
  components: {
    Avatar
  },
  props: [
    'name',
    'image',
    'channelId',
    'notificationCount',
    'you'
  ],
  computed: {
    ...mapState([
      'activeChannel'
    ])
  },
  methods: {
    ...mapActions([
      'setActiveChannelById'
    ])
  }
}
</script>

<style scoped lang="scss">
.channel-row {
  display: table;
  width: 100%;
  padding: 3px 10px;
  box-sizing: border-box;
  border-radius: 6px;
  font-size: 0;
  cursor: pointer;
  margin: 2px 0;
  transition: background 250ms ease-out;

  &:hover {
    background: rgba(255,255,255,0.5);
  }

  &.selected {
    cursor: default;
    background: #fff;

    @media only screen and (max-width: 768px) {
      cursor: pointer;
    }
  }
}

.img-col {
  display: table-cell;
  width: 1px;
}

.label {
  display: table-cell;
  font-size: 14.4px;
  padding: 0 10px 0;
  letter-spacing: 0.08px;
  font-weight: 400;
  vertical-align: middle;
  max-width: 0;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.you {
  display: table-cell;
  font-size: 14.4px;
  padding: 0 10px 0;
  width: 1px;
  letter-spacing: 0.08px;
  font-weight: 400;
  vertical-align: middle;
  opacity: 0.6;
  padding: 0 0 0 10px;
}

.notification {
  display: table-cell;
  vertical-align: middle;
  width: 1px;

  .bulb {
    min-width: 20px;
    padding: 0 4px;
    height: 20px;
    border-radius: 10px;
    color: #fff;
    background: #ff7676;
    font-size: 11.2px;
    text-align: center;
    line-height: 21px;
    font-weight: bold;
    box-sizing: border-box;
  }
}
</style>
