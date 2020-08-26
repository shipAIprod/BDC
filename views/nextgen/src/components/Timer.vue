<template>
  <section class="base-timer">
    <svg v-if="!showTimesUp && !votingComplete" class="base-timer__svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g class="base-timer__circle">
        <circle class="base-timer__path-elapsed" cx="50" cy="50" r="45"></circle>
        <path
          :stroke-dasharray="circleDasharray"
          class="base-timer__path-remaining"
          :class="remainingPathColor"
          d="
            M 50, 50
            m -45, 0
            a 45,45 0 1,0 90,0
            a 45,45 0 1,0 -90,0
          "
        ></path>
      </g>
    </svg>
    <span v-if="!showTimesUp && !votingComplete" class="base-timer__label">{{ formattedTimeLeft }}</span>
    <span v-if="showTimesUp && !votingComplete" class="base-timer__times-up">Time's up!</span>
    <div v-if="showThankYou && votingComplete" class="base-timer__thank-you" v-bind:class="{ 'animate-thank-you': animateThankYou }">
      <div class="swpoll-thankyou-msg">
        <svg width="22px" height="22px" viewBox="0 0 22 22" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
            <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                <g transform="translate(-257.000000, -284.000000)" stroke="#AEC14D" stroke-width="1.8">
                    <g id="Group" transform="translate(258.000000, 285.000000)">
                        <circle id="Oval" cx="10" cy="10" r="10"></circle>
                        <polyline id="Path" stroke-linecap="round" stroke-linejoin="round" points="6.42521741 9.48717949 9.23076923 12.2927313 13.4292733 8.09422721"></polyline>
                    </g>
                </g>
            </g>
        </svg>
        <p>Thank you for your vote</p>
      </div>
    </div>
  </section>
</template>

<script>
import { mapState } from 'vuex';

const FULL_DASH_ARRAY = 283;
const WARNING_THRESHOLD = 10;
const ALERT_THRESHOLD = 5;

const COLOR_CODES = {
  info: {
    color: "green"
  },
  warning: {
    color: "orange",
    threshold: WARNING_THRESHOLD
  },
  alert: {
    color: "red",
    threshold: ALERT_THRESHOLD
  }
};

const TIME_LIMIT = 20;

export default {
  name: 'Timer',
  data() {
    return {
      showTimesUp: false,
      timePassed: 0,
      timerInterval: null,
      animateThankYou: false
    };
  },
  computed: {
    ...mapState(['showThankYou', 'votingComplete']),
    circleDasharray() {
      return `${(this.timeFraction * FULL_DASH_ARRAY).toFixed(0)} 283`;
    },
    formattedTimeLeft() {
      const timeLeft = this.timeLeft;
      const minutes = Math.floor(timeLeft / 60);
      let seconds = timeLeft % 60;

      if (seconds < 10) {
        seconds = `0${seconds}`;
      }

      return `${minutes}:${seconds}`;
    },
    timeLeft() {
      return TIME_LIMIT - this.timePassed;
    },
    timeFraction() {
      const rawTimeFraction = this.timeLeft / TIME_LIMIT;
      return rawTimeFraction - (1 / TIME_LIMIT) * (1 - rawTimeFraction);
    },
    remainingPathColor() {
      const { alert, warning, info } = COLOR_CODES;

      if (this.timeLeft <= alert.threshold) {
        return alert.color;
      } else if (this.timeLeft <= warning.threshold) {
        return warning.color;
      } else {
        return info.color;
      }
    }
  },
  watch: {
    votingComplete(newValue) {
      if(this.showThankYou && newValue) {
        this.abortTimer();
        setTimeout(() => {
          this.animateThankYou = true;
        }, 300);
      } else {
        this.animateThankYou = false;
      }
    },
    timeLeft(newValue) {
      if (newValue === 0) {
        this.onTimesUp();
      }
    }
  },
  mounted() {
    this.startTimer();
  },
  methods: {
    abortTimer() {
      clearInterval(this.timerInterval);
    },
    onTimesUp() {
      this.abortTimer();
      this.showTimesUp = true;
      this.$store.dispatch('timeExpired');
    },
    startTimer() {
      this.timerInterval = setInterval(() => (this.timePassed += 1), 1000);
    }
  }
};
</script>

<style scoped lang="scss">
.base-timer {
  flex: 0 0 auto;
  position: relative;
  width: 54px;
  height: 54px;
  margin: 16px auto 0;

  &__svg {
    transform: scaleX(-1);
  }

  &__circle {
    fill: none;
    stroke: none;
  }

  &__path-elapsed {
    stroke-width: 7px;
    stroke: rgba(255,255,255,0.2);
  }

  &__path-remaining {
    stroke-width: 7px;
    stroke-linecap: round;
    transform: rotate(90deg);
    transform-origin: center;
    transition: 1s linear all;
    fill-rule: nonzero;
    stroke: currentColor;

    &.green {
      color: #fff;
    }

    &.orange {
      color: orange;
    }

    &.red {
      color: red;
    }
  }

  &__label {
    position: absolute;
    width: 54px;
    height: 54px;
    top: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
  }

  &__times-up {
    display: inline-block;
    padding: 4px 16px;
    border-radius: 25px;
    background-color: var(--secondary-color);
    color: #fff;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) scale(.2);
    opacity: 0;
    animation: pop cubic-bezier(0.175, 0.885, 0.320, 1.275) .5s;
    animation-iteration-count: 1;
    transform-origin: 50% 50%;
    animation-fill-mode: forwards;
    white-space: nowrap;
  }

  &__thank-you {
    display: inline-block;
    padding: 4px 16px;
    border-radius: 25px;
    background-color: var(--success-color);
    color: var(--white);
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) scale(.2);
    opacity: 0;
    animation: pop cubic-bezier(0.175, 0.885, 0.320, 1.275) .5s;
    animation-iteration-count: 1;
    transform-origin: 50% 50%;
    animation-fill-mode: forwards;
    white-space: nowrap;
  }
}

.swpoll-thankyou-msg {
  display: flex;
  align-items: center;
  transition: .5s ease-out;
  animation: fadepop cubic-bezier(0.175, 0.885, 0.320, 1.275) .5s;
  animation-iteration-count: 1;
  animation-fill-mode: forwards;

  p {
    margin: 0;
    font-size: 1.1rem;
  }

  svg {
    margin: 0 auto;
    display: block;
    transition: all 700ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
    width: 20px;
    height: auto;
    margin-right: 10px;
    transform: scale(.4);
    opacity: 0;

    circle,
    polyline {
      stroke: var(--white);
    }
  }
}

.animate-thank-you {

  .swpoll-thankyou-msg {

    svg {
      opacity: 1;
      transform: scale(1);
    }
  }
}
</style>
