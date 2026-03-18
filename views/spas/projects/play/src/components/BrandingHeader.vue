<template>
  <div class="swpoll-brandingbar">
    <div class="banner" v-if="brandingImage">
      <a v-if="brandingLink" :href="brandingLink" target="_blank">
        <img :src="brandingImage" />
      </a>
      <img v-else :src="brandingImage" />
    </div>
    <div>
      <a :href="brandingLink" target="_blank">{{ brandingName }}</a>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
  name: 'BrandingHeader',
  computed: {
    brandingName() {
      return this.$store.state.poll.brandingName || this.$store.state.pollGroup.brandingName;
    },
    brandingImage() {
      return this.$store.state.poll.brandingImage || this.$store.state.pollGroup.brandingImage;
    },
    brandingLink() {
      return this.$store.state.poll.brandingLink || this.$store.state.pollGroup.brandingLink;
    }
  }
};
</script>

<style scoped lang="scss">
.swpoll-brandingbar {
  z-index: 10;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
  font-style: normal;
  margin: 0;
  width: 100%;
  background-color: #fff;
  color: #3274c9;
  font-weight: 700;
  font-size: 15px;
  line-height: 20px;
  max-height: 7rem;

  .banner {
    display: inline-block;
    width: 100%;
    max-height: 5rem;


    img {
      width: 100%;
      object-fit: cover;
      height: 100%;
      max-height: 5rem;
    }
  }
  @media (max-width: 767px) {
    & {
      max-height: 4rem;
    }
    .banner {
      max-height: 3rem;
      img {
        max-height: 3rem;
      }
    }
  }
  @media (max-width: 480px) {
    & {
      max-height: 3rem;
    }
    .banner {
      max-height: 1.5rem;
      img {
        max-height: 1.5rem;
      }
    }
  }
}
</style>
