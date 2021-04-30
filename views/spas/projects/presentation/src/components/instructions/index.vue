<template>
  <div class="instr" :class="{ show: showInstructions }">
    <button class="btn-close" @click="togglePageSetting('showInstructions');">
      <svg-icon icon="close"></svg-icon>
    </button>
    <div class="instr-content" :class="{
      'three-col': WEBVotingEnabled && smsEnabled,
      'two-col': !smsEnabled
    }">
      <div v-if="WEBVotingEnabled" class="instr-panel web">
        <div class="inner">
          <p>Go to</p>
          <h5>{{ eventCodeUrl }}</h5>
          <div class="inner-picto">
            <img
              src="@/assets/img/instructions-web.svg"
              alt="Join poll on the web"
            />
          </div>
          <p>and enter</p>
          <p class="badge">{{ eventCode }}</p>
        </div>
      </div>
      <div v-if="smsEnabled" class="instr-panel text">
        <div class="inner">
          <p>Text</p>
          <h5>
            Option number
            <span class="no">1</span>
            <span class="no">2</span>
            ...
          </h5>
          <div class="inner-picto">
            <img
              src="@/assets/img/instructions-text.svg"
              alt="Text option number to vote"
            />
          </div>
          <p>to</p>
          <p class="badge">{{ formattedPhoneNumber }}</p>
        </div>
      </div>
      <div v-if="WEBVotingEnabled" class="instr-panel qr">
        <div class="inner">
          <p class="small">Scan the code using your phone camera</p>
          <div class="inner-picto inner-picto-qr">
            <!-- @ Todo replace with qrUrl -->
            <img v-if="qrCode" :src="qrCode" alt="Scan QR code to vote" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState, mapGetters } from "vuex";

import SvgIcon from "../svg-icon/";

export default {
  name: 'instructions',
  data() {
    return {
      eventCodeUrl: process.env.VUE_APP_EVENT_CODE_URL
    };
  },
  components: {
    SvgIcon
  },
  computed: {
    ...mapGetters([
      'showInstructions'
    ]),
    ...mapState({
      logo: (state) => state.user.logo,
      formattedPhoneNumber: (state) => state.user.formattedPhoneNumber,
      eventCode: (state) => state.user.eventCode,
      smsEnabled: (state) => state.poll.smsEnabled,
      WEBVotingEnabled: (state) => state.poll.WEBVotingEnabled,
      qrCode: (state) => state.user.qrCode
    })
  },
  methods: {
    ...mapActions([
      'togglePageSetting'
    ])
  }
};
</script>

<style scoped lang="scss">
.instr {
  position: fixed;
  left: 0;
  top: 0;
  width: 100vw;
  height: 100vh;
  background: rgba($color-white, 0.85);
  z-index: 20;
  display: flex;
  padding: 20px;
  opacity: 0;
  visibility: hidden;
  transition: 0.35s opacity, 0.35s visibility;
  &.show {
    opacity: 1;
    visibility: visible;
    .instr-content {
      opacity: 1;
      transform: scale(1);
    }
  }
}
.instr-content {
  display: flex;
  align-items: center;
  background-color: $color-white;
  border-radius: $element-roundness;
  height: 100%;
  width: 100%;
  box-shadow: 0 10px 40px 0 rgba(155, 155, 155, 0.28);
  padding: 20px 40px;
  transition: transform 400ms cubic-bezier(0.19, 1, 0.22, 1),
    0.25s ease-out opacity;
  opacity: 0;
  transform: scale(0.85);
  flex-flow: column wrap;
}
.instr-panel {
  flex: 1;
  text-align: center;
  padding: 0 15px;
  & + .instr-panel {
    border-left: 1px solid $color-g2;
  }
  p {
    font-size: 2vw;
    margin: 0;
    line-height: 1.2em;
  }
  h5 {
    font-size: 2.5vw;
    margin: 12px 0;
    line-height: 1.2em;
  }
  .no {
    background-image: url(../../assets/img/votebg.svg);
    background-repeat: no-repeat;
    background-position: top right;
    background-size: auto 100%;
    color: $color-white;
    font-size: 2.2vw;
    padding: 0 1vw;
    padding-right: 1.8vw;
    line-height: 1em;
    border-top-left-radius: 5px;
    border-bottom-left-radius: 5px;
  }
  .small {
    font-size: 1.6vw;
    max-width: 300px;
    margin-left: auto;
    margin-right: auto;
  }
  .badge {
    font-size: 2.5vw;
    font-weight: 500;
    background-color: $color-g2;
    display: inline-flex;
    padding: 8px 12px;
    border-radius: 8px;
    margin-top: 12px;
  }
}
.inner-picto {
  margin: 32px 0;
  img {
    width: 100%;
    height: auto;
    max-width: 320px;
  }
  display: inline-block;
}
.inner-picto-qr {
  width: 100%;
  img {
    width: 90%;
    max-width: 600px;
  }
}
.btn-close {
  position: absolute;
  right: 30px;
  top: 30px;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid $color-g2;
  background-color: transparent;
  border-radius: $element-roundness;
  transition: 0.2s border-color, transform 0.25s ease-out;
  z-index: 2;
  &:hover {
    border-color: transparent;
    transform: scale(1.12);
  }
}
.two-col .instr-panel {
  width: 50%;
}
.three-col .instr-panel {
  width: 33.3%;
}

.darktheme .instr {
  color: $theme-text;
}

@media screen and (max-height: 600px) {
  .inner-picto {
    margin: 4vh 0;
    img {
      max-width: 32vh;
    }
  }
  .inner-picto-qr img {
    max-width: 64vh;
  }
  .instr-panel {
    p {
      font-size: 5.5vh;
    }
  }
}
@media screen and (max-width: 650px) {
  .inner-picto img {
    max-width: 210px;
  }
}
</style>
