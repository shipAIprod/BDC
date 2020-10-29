<template>
  <div 
    class="channel-row"
    @click="setActiveChannelById(channelId)"
    :class="{ 'selected': channelId === activeChannel.id }"
  >
    <div class="img">
      <span>{{altName}}</span>
    </div>
    <div class="label">
      {{name}}<span class="you" v-if="you">you</span>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'ChannelRow',
  props: [
    'name',
    'channelId',
    'you'
  ],
  computed: {
    ...mapState([
      'activeChannel'
    ]),
    altName() {
      return (this.name || '').substring(0,1);
    }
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
  }
}

.img {
  display: table-cell;
  width: 33px;
  height: 33px;
  border-radius: 50%;
  background: rgba(0,0,0,0.2);
  text-align: center;

  span {
    font-size: 16px;
    line-height: 33px;
    text-transform: capitalize;
  }
}

.label {
  display: table-cell;
  font-size: 14.4px;
  padding: 0 10px 0;
  letter-spacing: 0.08px;
  font-weight: 400;
  vertical-align: middle;

  .you {
    opacity: 0.6;
    padding: 0 0 0 10px;
  }
}
</style>
