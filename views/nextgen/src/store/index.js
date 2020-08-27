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
      // image: 'https://placehold.it/40x40/333333',
      image: null,
      text: 'Non autem hoc',
      selected: false,
      correct: false
    }, {
      id: 1,
      percent: 45,
      // image: 'https://placehold.it/40x40/dddddd',
      image: '',
      text: 'Quid ergo attinet',
      selected: false,
      correct: true
    }, {
      id: 2,
      percent: 20,
      // image: 'https://placehold.it/40x40/999999',
      text: 'Semper enim ex eo',
      selected: false,
      correct: false
    }, {
      id: 3,
      percent: 30,
      // image: 'https://placehold.it/40x40/aaaaaa',
      text: 'Qui illud non dubitant',
      selected: false,
      correct: false
    }],
    showTimer: false,
    showThankYou: true,
    showAnimatedBackground: true,
    showResults: true,
    showMultiVote: true,
    showAdmin: true,
    cornerStyle: 'round',

    loaded: false,
    votingEnabled: true,
    votingComplete: false,
  },
  getters: {
    someSelected(state) {
      return state.options.some(({ selected }) => selected);
    },
    hasImages(state) {
      return state.options.some(({ image }) => image && image.length > 0);
    }
  },
  mutations: {
    toggleSetting(state, key) {
      state[key] = !state[key];
    },
    disableVoting(state) {
      state.votingEnabled = false;
    },
    completeVoting(state) {
      state.votingComplete = true;
    },
    toggleVote(state, optionId) {
      const selectedOption = state.options.find(({ id }) => id === optionId);
      selectedOption.selected = !selectedOption.selected;
    },
    setCornerStyle(state, cornerStyle) {
      if(['round', 'square'].includes(cornerStyle)) {
        state.cornerStyle = cornerStyle;
      } else {
        state.cornerStyle = 'round';
      }
    },
    setLoaded(state) {
      state.loaded = true;
    }
  },
  actions: {
    toggleSetting(context, key) {
      context.commit('toggleSetting', key);
    },
    timeExpired(context) {
      context.commit('disableVoting');
    },
    vote(context, optionId) {
      context.commit('toggleVote', optionId);
      if(!context.state.showMultiVote) {
        context.commit('disableVoting');
        context.commit('completeVoting');
      }
    },
    completeVoting(context) {
      context.commit('disableVoting');
      context.commit('completeVoting');
    },
    setCornerStyle(context, cornerStyle) {
      context.commit('setCornerStyle', cornerStyle);
    },
    setLoaded(context) {
      context.commit('setLoaded');
    }
  },
  modules: {
  }
})
