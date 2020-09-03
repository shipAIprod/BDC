import Vue from 'vue';
import Vuex from 'vuex';
import WebFont from 'webfontloader';
import axios from 'axios';
import UserToken from '../classes/UserToken';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    pollId: 1,
    question: 'Aliquam maximus, purus vel scelerisque hendrerit, turpis lacus bibendum lorem, non elementum lacus risus eget ligula?',
    options: [{
      id: 0,
      percent: 5,
      image: null,
      text: 'Non autem hoc',
      selected: false,
      correct: false
    }, {
      id: 1,
      percent: 45,
      image: '',
      text: 'Quid ergo attinet',
      selected: false,
      correct: true
    }, {
      id: 2,
      percent: 20,
      text: 'Semper enim ex eo',
      selected: false,
      correct: false
    }, {
      id: 3,
      percent: 30,
      text: 'Qui illud non dubitant',
      selected: false,
      correct: false
    }],
    showTimer: false,
    showThankYou: false,
    showAnimatedBackground: false,
    showResults: false,
    showMultiVote: false,
    showAdmin: false,
    cornerStyle: 'round',
    fontProvider: 'google',
    fontId: 'Open Sans',
    fontLoaded: false,
    background: null,

    loaded: false,
    votingEnabled: true,
    votingComplete: false,

    // FROM EJS
    staticContentLink: window.staticContentLink,
    assetsLink: window.assetsLink,
    accountName: window.accountName,
    wsOrigin: window.wsOrigin,
    wsPath: window.wsPath,
    environment: window.environment,
    getPollSettingsByIdLink: window.getPollSettingsByIdLink || 'https://votel.excitem.com/api/user/excitem/poll/active/settings?viewType=dynamic',
    basePath: window.basePath,
    captchaEnabled: window.captchaEnabled,
    audienceQaEnabled: window.audienceQaEnabled,
    audienceQaLink: window.audienceQaLink,
    templateLinks: window.templateLinks
  },
  getters: {
    getSelectedOptions(state) {
      return state.options.find(({ selected }) => selected);
    },
    fontFamilyCSS(state) {
      return `${state.fontId}`;
    },
    someSelected(state) {
      return state.options.some(({ selected }) => selected);
    },
    hasImages(state) {
      return state.options.some(({ image }) => image && image.length > 0);
    },
  },
  mutations: {
    toggleSetting(state, key, override) {
      state[key] = typeof override === 'boolean' ? override : !state[key];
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
    setPollId(state, pollId) {
      state.pollId = pollId;
    },
    setQuestion(state, question) {
      state.question = question;
    },
    setOptions(state, options) {
      state.options = options;
    },
    setBackground(state, background) {
      state.background = background;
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
    toggleSetting(context, key, override = null) {
      context.commit('toggleSetting', key, override);
    },
    timeExpired(context) {
      context.commit('disableVoting');
    },
    vote(context, optionId) {
      context.commit('toggleVote', optionId);
      if(!context.state.showMultiVote) {
        context.commit('disableVoting');

        axios
          .post(context.state.templateLinks.submitVote, {
            id: optionId,
            pollId: context.state.pollId,
            accountName: context.state.accountName,
            count: 1,
            userCookie: new UserToken().getByPollId(context.state.pollId)
          })
          .then(({ data }) => {
            console.log(data);
            context.commit('completeVoting');
          })
          .catch((e) => {
            console.log(e);
          });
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
    setPollId(context, pollId) {
      context.commit('setPollId', pollId);
    },
    setQuestion(context, question) {
      context.commit('setQuestion', question);
    },
    setOptions(context, options) {
      context.commit('setOptions', options);
    },
    setBackground(context, background) {
      context.commit('setBackground', background);
    },
    setLoaded(context) {
      context.commit('setLoaded');
    }
  },
  modules: {
  }
})
