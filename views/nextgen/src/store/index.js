import Vue from 'vue';
import Vuex from 'vuex';
import WebFont from 'webfontloader';
import axios from 'axios';
import UserToken from '../classes/UserToken';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    pollId: null,
    oldPollId: null,
    isActive: true,
    question: '',
    options: [],
    selectedOption: null,
    totalVotes: 0,
    showTimer: false,
    showThankYou: true,
    showAnimatedBackground: false,
    showResults: true,
    showMultiVote: false,
    showAdmin: false,
    cornerStyle: 'round',
    fontProvider: 'google',
    generalLimit: 1,
    fontId: 'Open Sans',
    stayTunedBackground: null,
    stayTunedTemplate: 'rainbow',
    fontLoaded: false,
    background: null,
    WEBBackgroundURI: 'none',
    WEBCallToActionSelectedBackground: 'none',
    WEBCallToActionText: '',
    WEBCorrectAnswerText: null,
    WEBNextLinkButtonTitle: null,
    WEBNextPollId: null,
    WEBNextType: 'none',
    WEBTemplateName: 'nextGen',
    WEBOnPollClosing: 'results',
    WEBResultPageText: 'Results',
    WEBShowCorrectOption: false,
    WEBStoryLinkImage: null,
    WEBStoryLinkText: null,
    WEBStoryLinkURL: null,
    WEBVotingEnabled: true,
    websocketConnected: false,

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
    basePath: window.basePath,
    viewType: window.viewType,
    captchaEnabled: window.captchaEnabled,
    audienceQaEnabled: window.audienceQaEnabled,
    audienceQaLink: window.audienceQaLink,
    templateLinks: window.templateLinks,
    dynamicLink: window.dynamicLink
  },
  getters: {
    getSelectedOptions(state) {
      return state.options.find(({ selected }) => selected);
    },
    fontFamilyCSS(state) {
      return `${state.fontId}`;
    },
    pollId(state) {
      return state.pollId;
    },
    oldPollId(state) {
      return state.oldPollId;
    },
    templateName(state) {
      return state.WEBTemplateName;
    },
    viewType(state) {
      return state.viewType;
    },
    getPollSettingsByIdLink(state) {
      const domainNameSuffix = {
        production: '',
        staging: 'qa',
        local: 'l'
      };
      return `https://vote${ domainNameSuffix[state.environment] }.excitem.com/api/user/${state.accountName}/poll/active/settings?viewType=${state.viewType}`;
    },
    getPollResultsByIdLink(state) {
      const domainNameSuffix = {
        production: '',
        staging: 'qa',
        local: 'l'
      };
      return `https://vote${ domainNameSuffix[state.environment] }.excitem.com/api/poll/${state.pollId}/results`;
    },
    getStayTunedLink(state) {
      const template = (state.stayTunedTemplate === 'custom')
        ? state.stayTunedTemplate + '?background=' + state.stayTunedBackground
        : state.stayTunedTemplate || 'rainbow';
      return `${state.basePath}play/stay-tuned-template/${template}`;
    },
    isDynamicLink(state) {
      return ['dynamic', 'nextPoll', 'CTA', 'leaderboard'].includes(state.viewType);
    },
    getNextLink(state) {
      const getPlayLink = () => {
        const append = state.accountName ? state.accountName + '/' : '';
        return state.templateLinks.playBase + append;
      }

      var nextLink = '';
      var targetPollId = 0;
      const playLink = getPlayLink();
      if (state.selectedOption && state.selectedOption.nextLink && state.selectedOption.nextLinkType) {
        if (state.selectedOption.nextLinkType === 'poll') {
          nextLink = playLink + state.selectedOption.nextLink;
        } else {
          nextLink = state.selectedOption.nextLink;
        }
      } else {
        var nextType = state.WEBNextType || '';
        if (nextType === 'poll') {
          targetPollId = state.WEBNextPollId;
          nextLink = (targetPollId) ? playLink + '/' + targetPollId : '';
        } else if (nextType === 'leaderboard') {
          nextLink = playLink + '/leaderboard';
        } else if (nextType === 'callToAction') {
          targetPollId = state.pollId;
          nextLink = (targetPollId) ? playLink + '/' + targetPollId + '/message' : '';
        }
      }
      return nextLink;
    },
    accountName(state) {
      return state.accountName;
    },
    someSelected(state) {
      return state.options.some(({ selected }) => selected);
    },
    hasImages(state) {
      return state.options.some(({ image }) => image && image.length > 0);
    },
    // if (pollInfo.poll_setting.WEBStoryLinkURL && !pollInfo.poll_setting.WEBStoryLinkURL.lastIndexOf('http', 0) === 0) {
    //   pollInfo.poll_setting.WEBStoryLinkURL = 'http://' + pollInfo.poll_setting.WEBStoryLinkURL;
    // }
    // if (typeof pollInfo.poll_setting.WEBStoryLinkImage !== 'string') {
    //   pollInfo.poll_setting.WEBStoryLinkImage = '';
    // } else if (pollInfo.poll_setting.WEBStoryLinkImage.length > 0 &&
    //            !pollInfo.poll_setting.WEBStoryLinkImage.lastIndexOf('http', 0) === 0) {
    //   pollInfo.poll_setting.WEBStoryLinkImage = 'http://' + pollInfo.poll_setting.WEBStoryLinkImage;
    // }
    // return {
    //   url: pollInfo.poll_setting.WEBStoryLinkURL,
    //   image: pollInfo.poll_setting.WEBStoryLinkImage,
    //   text: pollInfo.poll_setting.WEBStoryLinkText,
    // };
    formattedWEBStoryLinkURL(state) {
      return (state.WEBStoryLinkURL && !state.WEBStoryLinkURL.lastIndexOf('http', 0) === 0)
        ? 'http://' + state.WEBStoryLinkURL
        : state.WEBStoryLinkURL;
    },
    websocketConnected(state) {
      return state.websocketConnected;
    }
  },
  mutations: {
    SOCKET_ONOPEN (state) {
      console.log('wss open');
      state.websocketConnected = true;
    },
    SOCKET_ONCLOSE (state)  {
      console.log('wss close');
      state.websocketConnected = false;
    },
    SOCKET_ONERROR (state, event)  {
      console.error('WSS error', event);
    },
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
      state.selectedOption = state.options.find(({ id }) => id === optionId);
      state.selectedOption.selected = !state.selectedOption.selected;
    },
    setCornerStyle(state, cornerStyle) {
      ['round', 'square'].includes(cornerStyle)
        ? state.cornerStyle = cornerStyle
        : state.cornerStyle = 'round';
    },
    setPollId(state, pollId) {
      console.log('setPollId', pollId, state.pollId);
      state.oldPollId = state.pollId;
      state.pollId = pollId;
    },
    setQuestion(state, question) {
      state.question = question;
    },
    setOptions(state, { options, WEBCorrectOptionId, WEBShowCorrectOption }) {
      state.options = options.map(({
        id,
        optionText: text,
        percentage: percent,
        image,
        nextLink,
        nextLinkType
      }) => ({
        id,
        text,
        percent,
        image,
        nextLink,
        nextLinkType,
        selected: false,
        correct: WEBCorrectOptionId === id && WEBShowCorrectOption
      }));
    },
    setActive(state, active) {
      state.isActive = active;
    },
    setWebVotingEnabled(state, settings) {
      try {
        const {
          poll_setting: {
            WEBVotingEnabled
          }
        } = settings;
        state.WEBVotingEnabled = WEBVotingEnabled;
      } catch (e) {
        // @todo: Sentry
        console.log('setWebVotingEnabled err', e);
      }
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
    },
    updateOptionsResult(state, data) {
      for(let optionId in data) {
        const index = state.options.findIndex(({ id }) =>
          id === +optionId
        );
        if(index === -1) continue;
        state.options[index].percent = data[state.options[index].id] || 0;
      }
      console.log('updateOptionsResult', state.options, state.totalVotes);
    },
    updateOptionsResultFromVotes(state, votes) {
      for(let optionId in votes) {
        const index = state.options.findIndex(({ id }) =>
          id === +optionId
        );
        if(index === -1) continue;
        state.options[index].percent = Math.round((((state.options[index].percent * state.totalVotes / 100) + votes[state.options[index].id]) / (state.totalVotes + votes[state.options[index].id])) * 10000) / 100;
        state.totalVotes += votes[state.options[index].id];
      }
      console.log('updateOptionsResultFromVotes', state.options, state.totalVotes);
    },
    updateTotalVotes(state, total) {
      state.totalVotes = total;
      console.log('updateTotalVotes', state.options, state.totalVotes);
    },
    updatePollSettings(state, data) {
      Object.assign(state, data);
    }
  },
  actions: {
    savePollSettings({ commit }, data) {
      try {
        const {
          id: pollId,
          isActive,
          poll_questions: [{
            question,
            poll_options: options
          }],
          poll_setting: settings
        } = data;
        commit('setPollId', pollId);
        commit('setActive', isActive);
        commit('setQuestion', question);
        commit('setOptions', {
          options,
          WEBCorrectOptionId: settings.WEBCorrectOptionId,
          WEBShowCorrectOption: settings.WEBShowCorrectOption
        });
        commit('updatePollSettings', settings);
        commit('setLoaded');
      } catch (e) {
        // @todo: Sentry
        console.log('savePollSettings err', e);
      }
    },
    async loadPollSettings({ dispatch, getters }) {
      try {
        const {
          data: {
            pollInfo
          }
        } = await axios.get(getters.getPollSettingsByIdLink);
        dispatch('savePollSettings', pollInfo);
      } catch (e) {
        // @todo: Sentry
        console.log('loadPollSettings err', e);
      }
    },
    async loadPollResults({ commit, getters }) {
      try {
        const {
          data: {
            percentages,
            total
          }
        } = await axios.get(getters.getPollResultsByIdLink);
        commit('updateOptionsResult', percentages);
        commit('updateTotalVotes', total);
      } catch (e) {
        // @todo: Sentry
        console.log('loadPollResults err', e);
      }
    },
    toggleSetting({ commit }, key, override = null) {
      commit('toggleSetting', key, override);
    },
    timeExpired({ commit }) {
      commit('disableVoting');
    },
    async vote({ commit, state }, { optionId, recaptchaToken }) {
      commit('toggleVote', optionId);
      if(!state.showMultiVote) {
        commit('disableVoting');
        commit('completeVoting');

        await axios.post(state.templateLinks.submitVote, {
          id: optionId,
          pollId: state.pollId,
          accountName: state.accountName,
          count: 1,
          userCookie: new UserToken().getByPollId(state.pollId),
          recaptchaToken
        });

      }
    },
    completeVoting({ commit }) {
      commit('disableVoting');
      commit('completeVoting');
    },
    setCornerStyle({ commit }, cornerStyle) {
      commit('setCornerStyle', cornerStyle);
    },
    loadFont({ commit }, font) {
      commit('loadFont', font);
    },
    setBackground({ commit }, background) {
      commit('setBackground', background);
    },
    setFeedback(context, data) {
      console.log('setFeedback', data);
      // @todo: Future support
    },
    setResults({ commit }, data) {
      try {
        console.log('setResults', data);
        const {
          payload: {
            delta,
            set
          }
        } = data;
        if(delta) {
          commit('updateOptionsResultFromVotes', set);
        } else {
          const results = {};
          const {
            percentages,
            total
          } = set;
          for(let optionId in percentages) {
            results[+optionId.replace('id', '')] = percentages[optionId];
          }
          commit('updateOptionsResult', results);
          commit('updateTotalVotes', total);
        }
      } catch (e) {
        // @todo: Sentry
        console.log('setResults err', e);
      }
    },
    updatePollSettings({ dispatch, commit }, data) {
      console.log('updatePollSettings', data);
      try {
        const {
          payload: {
            delta,
            set
          }
        } = data;

        delta ?
          commit('setWebVotingEnabled', set) :
          dispatch('savePollSettings', set);
      } catch (e) {
        // @todo: Sentry
        console.log('updatePollSettings err', e);
      }
    },
    setNewActivePoll({ dispatch, commit }, data) {
      console.log('setNewActivePoll', data);
      !data.payload ?
        commit('setActive', false) :
        dispatch('savePollSettings', data.payload);
    }
  },
  modules: {
  }
})
