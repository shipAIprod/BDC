
<template>
  <div 
    class="instr"
    :class="{'show' : this.isVisible}">
      <button class="btn-close" @click="closeInstructions">
          <svg-icon icon="close"></svg-icon>
      </button>
      <div class="instr-content">
          <div
            v-if="this.showWeb" 
            class="instr-panel web">
              <div class="inner">
                  <p>Go to</p>
                  <h5>{{ this.webUrl }}</h5>
                  <div class="inner-picto">
                      <img src="@/assets/img/instructions-web.svg" alt="Join poll on the web">
                  </div>
                  <p>and enter</p>
                  <p class="badge">{{ this.webCode }}</p>
              </div>
          </div>
          <div
            v-if="this.showText" 
            class="instr-panel text">
              <div class="inner">
                  <p>Text</p>
                  <h5>
                      Answer number
                      <span class="no">1</span>
                  </h5>
                  <div class="inner-picto">
                      <img src="@/assets/img/instructions-text.svg" alt="Text option number to vote">
                  </div>
                  <p>to</p>
                  <p class="badge">{{ this.textNumber }}</p>
              </div>
          </div>
          <div
            v-if="this.showQr" 
            class="instr-panel qr">
              <div class="inner">
                  <p class="small">Scan the code using your phone camera</p>
                  <div class="inner-picto inner-picto-qr">
                      <!-- @ Todo replace with qrUrl prop -->
                      <img src="@/assets/img/qr-lrg.jpg" alt="Scan QR code to vote">
                  </div>
              </div>
          </div>
      </div>
  </div>
</template>

<script>

import SvgIcon from '../svg-icon/';

export default {
  name: 'instructions',
  components: {
      SvgIcon
  },
  props: {
      isVisible: {
          type: Boolean,
          default: true
      },
      showWeb: {
          type: Boolean,
          default: true
      },
      showText: {
          type: Boolean,
          default: true
      },
      showQr: {
          type: Boolean,
          default: true
      },
      webUrl: {
          type: String,
          default: "swiftpolling.com"
      },
      webCode: {
          type: String,
          default: "000000"
      },
      textNumber: {
          type: String,
          default: "(000) 000-000"
      },
      qrUrl: {
          type: String,
          default: "/assets/img/qr-lrg.jpg"
      },
  },
  methods: {
      closeInstructions() {
          this.isVisible = false;
      }
  },
};
</script>

<style scoped lang="scss">
.instr {
    position: fixed;
    left: 0;
    top: 0;
    width: 100vw;
    height: 100vh;
    background: rgba($color-white, .85);
    z-index: 20;
    display: flex;
    padding: 20px;
    opacity: 0;
    visibility: hidden;
    transition: .35s opacity, .35s visibility;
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
    box-shadow: 0 10px 40px 0 rgba(155,155,155,0.28);
    padding: 20px 40px;
    transition: transform 400ms cubic-bezier(0.190, 1.000, 0.220, 1.000), .25s ease-out opacity;
    opacity: 0;
    transform: scale(.85);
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
}
.inner-picto-qr {
    img {
        width: 80%;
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
    transition: .2s border-color, transform .25s ease-out;
    z-index: 2;
    &:hover {
        border-color: transparent;
        transform: scale(1.12);
    }
}
</style>


