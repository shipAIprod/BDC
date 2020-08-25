import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    headerImage: 'https://placehold.it/320x90/',
    question: 'Aliquam maximus, purus vel scelerisque hendrerit, turpis lacus bibendum lorem, non elementum lacus risus eget ligula?',
    options: [{
      id: 0,
      percent: 5,
      image: 'https://placehold.it/40x40/333333',
      text: 'Non autem hoc',
      selected: false,
      correct: false
    }, {
      id: 1,
      percent: 45,
      image: 'https://placehold.it/40x40/dddddd',
      text: 'Quid ergo attinet',
      selected: false,
      correct: true
    }, {
      id: 2,
      percent: 20,
      image: 'https://placehold.it/40x40/999999',
      text: 'Semper enim ex eo',
      selected: false,
      correct: false
    }, {
      id: 3,
      percent: 30,
      image: 'https://placehold.it/40x40/aaaaaa',
      text: 'Qui illud non dubitant',
      selected: false,
      correct: false
    }],
    showTimer: true,
    showAnimatedBackground: false,
    showThankYou: true,
    showMultiVote: false,

    start: false,
    votingEnabled: true,
    votingComplete: false,
  },
  mutations: {
    disableVoting(state) {
      state.votingEnabled = false;
    },
    completeVoting(state) {
      state.votingComplete = true;
    }
  },
  actions: {
    timeExpired(context) {
      context.commit('disableVoting');
    },
    vote(context) {
      if(!context.state.showMultiVote) {
        context.commit('disableVoting');
        context.commit('completeVoting');
      }
    }
  },
  modules: {
  }
})
