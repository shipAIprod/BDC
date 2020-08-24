<template>
  <div id="app">
    <Timer />
    <HeaderImage />
    <Question />
    <PoweredBy />
  </div>
</template>

<script>
import Timer from './components/Timer'
import HeaderImage from './components/HeaderImage'
import Question from './components/Question'
import PoweredBy from './components/PoweredBy'

export default {
  name: 'App',
  components: {
    Timer,
    HeaderImage,
    Question,
    PoweredBy
  }
}
</script>

<style>
body {
  background: #3A7FCF;
}

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
</style>
