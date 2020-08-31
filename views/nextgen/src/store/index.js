import Vue from 'vue';
import Vuex from 'vuex';
import WebFont from 'webfontloader';

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    // headerImage: 'https://placehold.it/320x90/',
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
    showAnimatedBackground: false,
    showResults: true,
    showMultiVote: false,
    showAdmin: true,
    cornerStyle: 'round',
    fontProvider: 'google',
    fontId: 'Noto Sans JP',
    fontLoaded: false,

    loaded: false,
    votingEnabled: true,
    votingComplete: false,
  },
  getters: {
    fontFamilyCSS(state) {
      return `${state.fontId}`;
    },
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
      ['round', 'square'].includes(cornerStyle)
        ? state.cornerStyle = cornerStyle
        : state.cornerStyle = 'round';
    },
    loadFont(state, font) {
      const data = {
        fontloading() {
          state.fontLoaded = false;
        },
        fontactive() {
          state.fontId = font.id;
          state.fontProvider = font.provider;
          state.fontLoaded = true;
        }
      };
      switch(font.provider) {
        case 'google':
          data[font.provider] = {
            families: [font.id]
          };
      }

      WebFont.load(data);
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
    loadFont(context, font) {
      context.commit('loadFont', font);
    },
    setLoaded(context) {
      context.commit('setLoaded');
    }
  },
  modules: {
  }
})
