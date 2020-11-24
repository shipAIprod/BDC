<template>
  <section>
    <fa-icon 
      :icon="['fas', 'certificate']" 
      size="lg"
    />
    <div class="check">
      <div class="v-align">
        <fa-icon 
          :icon="['fas', 'check']" 
          size="lg"
        />
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'VerifiedIcon'
}
</script>

<style scoped lang="scss">
section {
  position: relative;
  display: inline-block;
  font-size: 12px;
  color: royalblue;
  margin: -2px 0;

  .check {
    display: table;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    text-align: center;
    color: #fff;
    font-size: 5px;
    line-height: 5px;

    > .v-align {
      display: table-cell;
      vertical-align: middle;
    }
  }
}
</style>
