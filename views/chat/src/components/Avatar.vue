<template>
  <div class="img">
    <span>{{altName}}</span>
  </div>
</template>

<script>
export default {
  name: 'Avatar',
  props: [
    'name'
  ],
  computed: {
    altName() {
      return (this.name || '').substring(0,1);
    }
  }
}
</script>

<style scoped lang="scss">
.img {
  display: block;
  min-width: 33px;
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
</style>
