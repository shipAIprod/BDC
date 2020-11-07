<template>
  <div class="notification" v-bind:class="{
    'success': type === 'success',
    'warning': type === 'warning',
    'error': type === 'error',
    'info': type === 'info',
  }">
    <div v-if="icon" class="icon">
      <fa-icon 
        :icon="icon" 
        size="1x" 
      />
    </div>
    <div class="label">{{message}}</div>
  </div>
</template>

<script>
export default {
  name: 'Notification',
  props: [
    'type',
    'message',
    'icon'
  ]
}
</script>

<style scoped lang="scss">
.notification {
  position: relative;
  padding: 3px 10px;
  display: table;
  width: 100%;

  > * {
    display: table-cell;
    vertical-align: middle;
  }

  .icon {
    opacity: 0.5;
    width: 1px;
    padding: 0 10px 0 0;
  }

  .label {
    font-size: 14.4;
  }

  &.error {
    background: red;
    color: #fff;
  }
}
</style>
