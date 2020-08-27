<template>
  <section class="swpoll-content start">
    <Admin v-if="showAdmin" />
    <Background />
    <Timer v-if="showTimer || showThankYou" />
    <HeaderImage v-if="headerImage" />
    <Question />
    <Options />
    <VoteButton />
    <PoweredBy />
  </section>
</template>

<script>
import { mapState } from 'vuex';

import Admin from './components/Admin';
import Background from './components/Background';
import Timer from './components/Timer';
import HeaderImage from './components/HeaderImage';
import Question from './components/Question';
import Options from './components/Options';
import VoteButton from './components/VoteButton';
import PoweredBy from './components/PoweredBy';

export default {
  name: 'App',
  components: {
    Admin,
    Background,
    Timer,
    HeaderImage,
    Question,
    Options,
    VoteButton,
    PoweredBy
  },
  computed: {
    ...mapState(['showAdmin', 'showTimer', 'headerImage', 'showThankYou'])
  }
}
</script>

<style lang="scss">
:root {
  --font-body: Circular, Helvetica Neue, Helvetica, Arial, sans-serif;
  --font-head: Circular, Helvetica Neue, Helvetica, Arial, sans-serif;
  --background-img: none;
  --background-color: #3A7FCF;
  --text-color: #fff;
  --content-block-width: 460px;

  --preloader-bg: #3A7FCF;

  --padding-hor: 40px;
  --padding-vert: 20px;

  --secondary-color: #6E5ABF;
  
  --question-color: #fff;
  --question-fontsize: 20px;
  --question-topmmargin: 30px;
  --question-bottommargin: 30px;

  --question-image-max-height: 140px;
  
  --answer-color: #fff;
  --answer-gradient: linear-gradient(180deg, #2D5F9B 0%, #143162 100%);
  --answer-bg: #2D5F9B;
  --answer-fontsize: 18px;
  --answer-bottommargin: 10px;
  --answer-bordercolor: #fff;
  --answer-borderactivecolor: #aee5f3;
  --answer-bg-active: #fff;
  --answer-bg-activeRGB: 255,255,255;
  --answer-active: #222;
  --answer-borderwidth: 1px;
  --answer-borderactivewidth: 3px;
  --answer-radius: 30px;
  --answer-padding-ver: 8px;
  --answer-padding-hor: 20px;
  --answer-min-height: 50px;

  --answer-img-width: 40px;
  --answer-img-height: 40px;
  --answer-img-radius: 50%;

  --result-bar-bg: rgba(255,255,255,.3);
  --result-bar-color: #fff;
  --result-bar-fontsize: 80px;
  --result-bar-correct-bg: #3ad67f;
  --result-bar-correct-bgRGB: 58, 214, 127;
  --result-bar-correct-color: #fff;

  --form-bg: transparent;
  --form-color: rgba(0,0,0,.8);
  --form-placeholder-color: rgba(255,255,255,.5);
  --form-height: 50px;

  --button-radius: 30px;
  --button-bg: #3ad67f;
  --button-color: #fff;

  --success-color: #3ad67f;
  --danger-color: #ff7676;
  --white: #fff;
}

@font-face {
  font-family: 'Circular';
  src: url('./assets/fonts/CircularStd-Book.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
}  

@font-face {
  font-family: 'Circular';
  src: url('./assets/fonts/CircularStd-Bold.woff2') format('woff2');
  font-weight: 700;
  font-style: normal;
}

@keyframes pop {
  0% {
    opacity:0;
    transform: translate(-50%, -50%) scale(.2);
  }
  100% {
    opacity:1.00;
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes fadepop {
  0% {
    opacity:0;
    transform: scale(.2);
  }
  100% {
    opacity:1.00;
    transform: scale(1);
  }
}

html {
  height: 100%;
}

body {
  font-family: var(--font-body);
  background-color: var(--background-color);
  color: var(--text-color);
  margin: 0;
  height: 100%; 
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-head);
}

* {
  box-sizing: border-box;
}

.swpoll-content {
  padding: 0 var(--padding-hor);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  @media only screen and (min-width: 650px) { 
    max-width: var(--content-block-width);
    margin: 0 auto;
  }
}
</style>
