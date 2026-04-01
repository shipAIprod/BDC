<template>
  <div class="swpoll-brandingbar" :class="{ 'has-branding-name': brandingName, 'nav-visible': navVisible }">
    <div class="banner" v-if="brandingImage">
      <a v-if="brandingLink" :href="brandingLink" target="_blank">
        <img :src="brandingImage" />
      </a>
      <img v-else :src="brandingImage" />
    </div>
    <div class="branding-name" v-if="brandingName">
      <a :style="{ color: questionTextColor }" :href="brandingLink" target="_blank">{{ brandingName }}</a>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
  name: 'BrandingHeader',
  props: {
    navVisible: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapState('poll', [
      'questionTextColor'
    ]),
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
  align-items: center;
  font-style: normal;
  margin: 0;

  &.nav-visible {
    margin-top: 60px;
  }
  width: 100%;
  color: #3274c9;
  font-weight: 700;
  font-size: 15px;
  line-height: 20px;

  &:not(.has-branding-name) {
    justify-content: flex-start;
    min-height: 0;
    background-color: transparent;

    .banner {
      width: 100%;
      line-height: 0;
      max-width: 1550px;

      img {
        width: 100%;
        height: auto;
        max-height: 130px;
        display: block;
        vertical-align: bottom;
      }
    }
  }

  &.has-branding-name {
    justify-content: space-between;
    min-height: 32px;
    max-height: 175px;

    .branding-name {
      width: 100%;
      text-align: center;
      color: #fff;
    }

    .banner {
      width: 100%;
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: center;
      max-width: 1550px;

      img {
        width: 100%;
        height: auto;
        max-height: 130px;
        object-fit: contain;
        display: block;
      }
    }
  }

  @media (max-width: 767px) {
    &:not(.has-branding-name) .banner {
      min-height: 5rem;
      height: 5rem;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        min-height: 5rem;
        object-fit: cover;
        object-position: center;
      }
    }
    &.has-branding-name {
      max-height: 130px;
      .banner {
        min-height: 5rem;
        height: 5rem;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          min-height: 5rem;
          max-height: none;
          object-fit: cover;
          object-position: center;
        }
      }
      .branding-name a {
        font-size: 12px;
      }
    }
  }
  @media (max-width: 480px) {
    &:not(.has-branding-name) .banner {
      min-height: 5rem;
      height: 5rem;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        min-height: 5rem;
        object-fit: cover;
        object-position: center;
      }
    }
    &.has-branding-name {
      max-height: 130px;
      .banner {
        min-height: 5rem;
        height: 5rem;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          min-height: 5rem;
          max-height: none;
          object-fit: cover;
          object-position: center;
        }
      }
      .branding-name a {
        font-size: 11px;
      }
    }
  }
}
</style>
