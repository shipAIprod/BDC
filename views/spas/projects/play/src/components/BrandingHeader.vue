<template>
  <div class="swpoll-brandingbar">
    <p>{{ brandingName }}</p>
  </div>
</template>

<script>
import { mapState } from 'vuex'
export default {
  name: 'BrandingHeader',
  props: {
  },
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
   p {
     margin: 0;
     width: 100%;
     background-color: #fff;
     color: blue;
     padding: 6px;
   }
 }
</style>
