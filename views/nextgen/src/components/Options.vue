<template>
  <section v-bind:class="{ 'voting-disabled': !votingEnabled, 'show-results': votingComplete && showResults }">
    <a v-for="option in options" 
      :key="option" 
      v-on:click="vote(option, $event)" 
      href="#" 
      class="swpoll-vote item1 showanswer" 
      id="button" 
      v-bind:class="{ 'selected': option.selected, 'correct': option.correct }"
    >
      <div class="swbar">
        <div class="swbar-bar" :style="{ width: option.displayPercent + '%' }"></div>
      </div>
      <p class="swperc">
        <span class="swvalue">{{option.percent}}</span>%
      </p>
      <div class="swpoll-check">
        <input type="checkbox">
        <svg viewBox="0 0 17 13" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
          <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round">
            <g id="Artboard" transform="translate(-118.000000, -138.000000)" stroke="#08E22C" stroke-width="2">
              <polyline id="Path" points="119.424798 143.943473 125.336893 149.804049 133.424798 139.804049"></polyline>
            </g>
          </g>
        </svg>
      </div>
      <div v-if="hasImages" class="swimg">
        <img :src="option.image" :alt="option.text">
      </div>
      <div class="text">
        <p>{{option.text}}</p>
      </div>
    </a>   
  </section>
</template>

<script>
import { mapState, mapGetters } from 'vuex';

export default {
  name: 'Options',
  props: {
  },
  computed: {
    ...mapState(['votingEnabled', 'votingComplete', 'options', 'showResults']),
    ...mapGetters(['hasImages'])
  },
  watch: {
    votingComplete(newValue) {
      if(this.showResults && newValue) {
        for(let i = 0; i < this.options.length; i++) {
          this.options[i].displayPercent = this.options[i].percent;
        }
      }
    }
  },
  methods: {
    vote(option, event) {
      event.preventDefault();

      this.$store.dispatch('vote', option.id);

      // const pollItem = $(this);

      //-- If timer is active, stop and remove it
      // if (options.showTimer) {
      //   stopTimer();
      // }

      //-- If Thankyou msg is enabled
      // if (options.showThankyou) {
      //   disableVoting();
      // }

      //-- If multivote enable selecting multiple items
      // if (options.isMultiselect) {
      //   let pollCheck = pollItem.find('input[type="checkbox"]');
      //   pollItem.toggleClass('active');
      //   pollCheck.prop('checked', !pollCheck.prop('checked'));

      //   $('.btn-multivote').on('click', function(){

      //     //-- If Captcha is enabled, show captcha first
      //     if (options.showCaptcha) {
      //       showCaptcha();
      //       disableVoting();
      //     }
      //     else {
      //       disableVoting();
      //       handleVote(pollItem);
      //     }
          
      //   });
      // }
      // else
      // {
      //   //-- Apply temporary active class
      //   pollItem.addClass('active');

      //   //-- If Captcha is enabled, show captcha first
      //   if (options.showCaptcha) {
      //     showCaptcha();
      //     disableVoting();
      //   }
      //   else {
      //     handleVote(pollItem);
      //   }

      // }
    }
  }
}
</script>

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  margin: 16px auto 0;
}

.swpoll-vote {
  display: flex;
  align-items: center;
  position: relative;
  color: var(--answer-color);
  box-shadow: inset 0 0 0 var(--answer-borderwidth) var(--answer-bordercolor);
  transition: transform 900ms cubic-bezier(0.230, 1.000, 0.320, 1.000), 
              box-shadow 350ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  border-radius: var(--answer-radius);
  padding: var(--answer-padding-ver) var(--answer-padding-hor);
  text-decoration: none !important;
  margin-bottom: var(--answer-bottommargin);
  transition: .3s ease-out;
  transform-origin: center;
  transform: scale(.8);
  transform-style: preserve-3d;
  opacity: 0;
  backdrop-filter: blur(4px);
  min-height: var(--answer-min-height);
  &.showanswer {
    transform: scale(1);
    opacity: 1;
    .swimg {
      opacity: 1;
      transform: scale(1);
      transition-delay: .4s;
    }
    &:hover {
      .swimg {
        transform: scale(1.1);
        transition-delay: 0s;
      }
    }
  }
  p {
    margin: 0;
  }

  .text {
    padding-right: 50px;
    flex: 1 1 auto;
    position: relative;
    z-index: 1;

    p {
      font-size: var(--answer-fontsize);

      span {
        display: inline;

        &.animateLetter {
          animation: letterPop ease-in-out .35s;
          animation-iteration-count: 1;
          animation-fill-mode: forwards;
          position: relative;
        }
      }
    }
  }

  .swpoll-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
    width: 24px;
    height: 24px;
    border: 1px solid rgba(255,255,255,.8);
    border-radius: 4px;
    position: relative;
    z-index: 2;
    flex: 0 0 auto;

    input {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
    }

    svg {
      width: 65%;
      height: auto;
      transition: all 500ms cubic-bezier(0.175, 0.885, 0.320, 1.275);
      opacity: 0;
      transform: scale(.2);

      g {
        stroke: var(--button-bg);
      }
    }
  }

  .swbar {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    border-radius: var(--answer-radius);
    overflow: hidden;
    transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);

    .swbar-bar {
      background: var(--result-bar-bg);
      border-radius: 3px;
      position: absolute;
      left: 0;
      top: 0;
      width: 0;
      transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
      height: 100%;
    }
  }

  .swperc {
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0;
    transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
    visibility: hidden;
    z-index: 1;
  }

  .swimg {
    width: var(--answer-img-width);
    height: var(--answer-img-height);
    border-radius: var(--answer-img-radius);
    overflow: hidden;
    margin: -2px;
    margin-left: -10px;
    margin-right: 14px;
    flex: 0 0 auto;
    transition: all 2500ms cubic-bezier(0.22, 1, 0.36, 1);
    transform: scale(.6);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &:hover,
  &:active {
    color: var(--answer-color);
    box-shadow: inset 0 0 0 var(--answer-borderwidth) transparent, 0 0 0 3px var(--answer-bordercolor);
  }
  &.selected {
    // transform: scale(1.03);s
    background-color: var(--answer-bg-active);
    color: var(--answer-active);
    box-shadow: none;
    &:focus {
      color: var(--answer-active);
    }
    .swpoll-check {
      background-color: rgba(255,255,255,.95);
      svg {
        opacity: 1;
        transform: scale(1);
      }
    }
  }
  &:focus {
    color: var(--answer-color);
  }

  &:nth-child(1) {

    .swperc,
    .swbar,
    .swbar-bar {
      transition-delay: 300ms;
    }
  }

  &:nth-child(2) {

    .swperc,
    .swbar,
    .swbar-bar {
      transition-delay: 600ms;
    }
  }

  &:nth-child(3) {

    .swperc,
    .swbar,
    .swbar-bar {
      transition-delay: 900ms;
    }
  }

  &:nth-child(4) {

    .swperc,
    .swbar,
    .swbar-bar {
      transition-delay: 1200ms;
    }
  }
}

.voting-disabled {
  .swpoll-vote {
    pointer-events: none;
  }
}

.show-results {

  .swperc {
    opacity: 1;
    visibility: visible;
  }

  .swbar {
    .swbar-bar {}
  }

  .correct {

    .swbar-bar {
      background-color: var(--result-bar-correct-bg);
    }

    &.selected {
      
      .swbar {
        background-color: var(--result-bar-correct-bg);
      }
    }
  }
}
</style>
