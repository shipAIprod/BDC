<template>
  <div v-bind:class="{
    'success': type === 'success',
    'warning': type === 'warning',
    'error': type === 'error',
    'info': type === 'info',
  }">
    {{message}}
  </div>
</template>

<script>
export default {
  name: 'Notification',
  props: [
    'type',
    'message'
  ]
}
</script>

<style scoped lang="scss">
div {
  position: relative;
  padding: 12px;

  &.error {
    background: red;
    color: #fff;
  }
}
</style>
