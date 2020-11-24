<template>
  <section>
    <fa-icon 
      :icon="['fas', 'certificate']" 
      size="lg"
    />
    <div class="check">
      <fa-icon 
        :icon="['fas', 'check']" 
        size="lg"
      />
    </div>
  </section>
</template>

<script>
export default {
  name: 'VerifiedIcon',
}
</script>

<style scoped lang="scss">
section {
  position: relative;
  display: inline-block;
  font-size: 12px;
  color: royalblue;

  .check {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    text-align: center;
    color: #fff;
    font-size: 6px;
    line-height: 19px;
  }
}
</style>
