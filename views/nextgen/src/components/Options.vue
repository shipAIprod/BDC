<template>
  <section v-bind:class="{ 'voting-disabled': !votingEnabled }">
    <a v-for="option in options" 
      :key="option.id" 
      v-on:click="vote(option, $event)" 
      href="#" 
      class="swpoll-vote item1 showanswer" 
      id="button" 
      v-bind:class="{ 'selected': option.selected }"
      :data-id="option.id" 
      :data-perc="option.percent"
    >
      <div class="swbar">
        <div class="swbar-bar"></div>
      </div>
      <p class="swperc"><span class="swvalue">{{option.percent}}</span>%</p>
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
    ...mapState(['votingEnabled', 'votingComplete', 'options']),
    ...mapGetters(['hasImages'])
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

  .swperc {
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0;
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
    transition: all 650ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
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
    transform: scale(1.03);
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
}

.voting-disabled {
  .swpoll-vote {
    pointer-events: none;
  }
}
</style>
