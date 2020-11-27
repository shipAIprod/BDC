<template>
  <main class="ex">
    <div class="ex-side">
      <info-side phone="(000)111-1111" webCode="12345" />
    </div>
    <div class="ex-content">
      <poll :pollData="pollData" :pollOptions="pollOptions" />
    </div>
    <Control />
    <Settings :isVisible="false" />
    <Instructions :isVisible="false" />
  </main>
</template>

<script>
import Control from '../components/control/'
import InfoSide from '../components/info-side/'
import Poll from '../components/poll/'
import Settings from '../components/settings/'
import Instructions from '../components/instructions/'

export default {
  components: { Control, InfoSide, Poll, Settings, Instructions },
  data() {
    return {
      pollOptions: {
        title: 'What is the highest-grossing film of all time without taking inflation into account?',
        backgroundColor: '#FDC734',
        textColor: '#102037',
        barsColor: '#F1424D',
        backgroundImage: true,
        bgImage: 'fjord.jpg',
        titleWithImage: false,
        titleImage: '',
      },
      pollData: [
        {
          title: 'Titanic',
          votes: 135,
          totalVotes: 266,
          answerImg: 'answerimg1.jpg'
        },
        {
          title: 'Avengers: Endgame',
          votes: 27,
          totalVotes: 266,
          answerImg: 'answerimg2.jpg'
        },
        {
          title: 'Avatar',
          votes: 96,
          totalVotes: 266,
          answerImg: 'answerimg3.jpg'
        },
        {
          title: 'Star Wars: The Force Awakens',
          votes: 8,
          totalVotes: 266,
          answerImg: 'answerimg4.jpg'
        }
      ]
    }
  }
}
</script>

<style scoped lang="scss">
.ex {
  display: flex;
  height: 100vh;
  padding: $wrapper-padding;
}
.ex-side {
  flex: 0 0 auto;
  width: $side-width;
  display: flex;
  align-items: center;
  padding-right: $wrapper-padding
}
.ex-content {
  flex: 1 1 auto;
}
</style>
