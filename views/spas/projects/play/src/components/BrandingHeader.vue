<template>
  <div class="swpoll-brandingbar">
    <p>{{ brandingName }}</p>
  </div>
</template>

<script>
import { mapState } from 'vuex'
export default {
  name: 'BrandingHeader',
  computed: {
    ...mapState('pollGroup', [
      'brandingName'
    ])
  }
}
</script>

<style scoped lang="scss">
 .swpoll-brandingbar {
   z-index: 10;
   display: flex;
   column-gap: 16px;
   justify-content: space-between;
   min-height: 32px;
   p {
    font-style: normal;
    margin: 0;
    width: 100%;
    background-color: #fff;
    color: #3274C9;
    padding: 6px;
    font-weight: 700;
    font-size: 15px;
    line-height: 20px;
   }
 }
</style>
