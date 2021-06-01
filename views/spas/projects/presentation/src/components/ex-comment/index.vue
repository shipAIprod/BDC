<template>
  <div class="ex-comment">
    <div class="ex-avatar" v-bind:style="{ backgroundColor: this.bgColor }">
      <p v-if="this.user && this.user !== 'QA'">{{ this.user }}</p>
      <svg
        v-else
        width="15px"
        height="19px"
        viewBox="0 0 15 19"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
      >
        <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
          <g id="Artboard" fill-rule="nonzero" stroke="#FFFFFF" stroke-width="2">
            <g id="Group-3">
              <path
                d="M11.9234995,11.8254818 C11.0855194,11.3677507 10.1244792,11.1079573 9.10288575,11.1079573 L6.67489203,11.1079573 C5.62464965,11.1079573 4.63886727,11.3827262 3.78526047,11.8638974 C1.99014686,12.874422 0.777777778,14.7984556 0.777777778,17.0050715 C0.777777778,18.0097906 1.59226348,18.8242763 2.59698251,18.8242763 L13.1807953,18.8242763 C14.1855143,18.8242763 15,18.0097906 15,17.0050715 L15,17.0050715 L15,17.0050715 C15,14.7698068 13.7563776,12.8255887 11.9234995,11.8254818 Z"
                id="Path"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M7.88921444,1 C8.86707719,1 9.7506224,1.42522194 10.3917173,2.10259318 C11.0522013,2.80045064 11.4574107,3.76501381 11.4574107,4.82668742 C11.4574107,5.58358437 11.2514924,6.2908139 10.8936993,6.887581 C10.5305957,7.49320569 10.0113395,7.985467 9.39311283,8.29549235 C8.93677821,8.5246626 8.42681667,8.65272373 7.88921444,8.65272373 C7.35161221,8.65272373 6.84165068,8.5246626 6.38479995,8.29523335 C5.76708941,7.985467 5.2478332,7.49320569 4.88472956,6.887581 C4.52693651,6.2908139 4.32101818,5.58358437 4.32101818,4.82668742 C4.32101818,3.76501381 4.72622756,2.80045064 5.38671156,2.10259318 C6.02780649,1.42522194 6.91135169,1 7.88921444,1 Z"
                id="Path"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
    <div class="ex-comment-msg"
         :style="{ color: fontColor, 'font-family': fontFamily }">
      <div class="ex-tip-l">
        <svg
          width="7px"
          height="27px"
          viewBox="0 0 7 27"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          xmlns:xlink="http://www.w3.org/1999/xlink"
        >
          <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
            <g id="Artboard" fill="#FFFFFF">
              <path
                d="M7,27.6083418 C7,24.7529092 6.05986881,21.9769068 4.32480587,19.709077 L0,14.0563002 L4.63718516,7.45592786 C6.17488245,5.26723488 7,2.65748517 7,-0.0173774254 L7,27.6083418 Z"
                id="Path"
              />
            </g>
          </g>
        </svg>
      </div>
      <div class="ex-tip-r">
        <svg
          width="7px"
          height="28px"
          viewBox="0 0 7 28"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          xmlns:xlink="http://www.w3.org/1999/xlink"
        >
          <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
            <g id="Artboard" fill="#FFFFFF">
              <path
                d="M7,27.6083418 C7,24.7529092 6.05986881,21.9769068 4.32480587,19.709077 L0,14.0563002 L4.63718516,7.45592786 C6.17488245,5.26723488 7,2.65748517 7,-0.0173774254 L7,27.6083418 Z"
                id="Path"
                transform="translate(3.500000, 13.795482) scale(-1, 1) translate(-3.500000, -13.795482) "
              />
            </g>
          </g>
        </svg>
      </div>
      <p>{{ this.message }}</p>
    </div>
  </div>
</template>

<script>
import {
  mapGetters
} from 'vuex';

export default {
  name: 'ex-comment',
  props: {
    message: {
      type: String,
      default: ''
    },
    user: {
      type: String,
      default: 'QA'
    },
    bgColor: {
      type: String,
      default: 'rgb(245, 208, 61)'
    }
  },
  computed: {
    ...mapGetters([
      'fontColor',
      'fontFamily'
    ])
  },
};
</script>

<style lang="scss">
@import "../../assets/scss/variables";
@import '../../assets/scss/mixins';

.ex-comment {
  display: flex;
  margin-bottom: 14px;
  &:nth-child(even) {
    align-self: flex-end;
    flex-direction: row-reverse;
    .ex-tip-l {
      display: none;
    }
    .ex-tip-r {
      display: block;
    }
    .ex-avatar {
      margin-right: 0;
      margin-left: 20px;
    }
  }
}
.ex-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  flex: 0 0 auto;
  p {
    margin: 0;
  }
}
.ex-comment-msg {
  background-color: $color-white;
  color: $color-dark;
  border-radius: 8px;
  padding: 20px 30px;
  position: relative;
  p {
    font-size: 1.8rem;
    line-height: 1.4em;
    margin: 0;
  }
}
.ex-tip-l, .ex-tip-r {
  position: absolute;
  top: 12px;
}
.ex-tip-l {
  right: 100%;
}
.ex-tip-r {
  left: 100%;
  display: none;
}
</style>
