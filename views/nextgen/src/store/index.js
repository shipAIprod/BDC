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
    showMultiVote: false,
    showAdmin: false,
    cornerStyle: 'round',
    fontProvider: 'google',
    generalLimit: 1,
    fontId: 'Open Sans',
    stayTunedBackground: null,
    stayTunedTemplate: 'spectrum',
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
    WEBOnPollClosing: 'tuned',
    WEBResultPageText: 'Results',
    WEBShowCorrectOption: false,
    WEBStoryLinkImage: null,
    WEBStoryLinkText: null,
    WEBStoryLinkURL: null,
    WEBVotingEnabled: true,
    WEBResultsEnabled: true,
    websocketConnected: false,

    loaded: false,
    votingEnabled: true,
    votingComplete: false,

    // FROM EJS
    staticContentLink: window.staticContentLink,
    assetsLink: window.assetsLink,
    accountName: window.accountName,
    activeLinkParams: window.activeLinkParams,
    wsOrigin: window.wsOrigin,
    wsPath: window.wsPath,
    environment: window.environment,
    basePath: window.basePath,
    viewType: window.viewType,
    lastWebPollId: window.lastWebPollId,
    captchaEnabled: window.captchaEnabled,
    audienceQaEnabled: window.audienceQaEnabled,
    audienceQaLink: window.audienceQaLink,
    templateLinks: window.templateLinks,
    dynamicLink: window.dynamicLink,
    pollSettingsLink: window.pollSettingsLink,
    previewData: window.previewData
  },
  getters: {
    getBrandClassName: (state) => {
      const BRAND_MAP = {
        mcdonalds: [
          'a02f3821-8013-4519-93d5-c50ba5014a6f', // marc preprod
          'cc639326-805c-4c99-a5aa-e9ab088457e4', // mcd prod
          'd4ef8047-544b-4a86-9240-ed701310364f', // mcd prod
        ]
      }

      for (const key in BRAND_MAP) {
        if (BRAND_MAP[key].includes(state.accountName)) {
          return key;
        }
      }
    },
    getOptionById: (state) => (id) => {
      return state.options.find((option) => option.id === id);
    },
    backgroundURL(state) {
      return `${(state.WEBBackgroundURI || '').includes('http') ? '' : state.templateLinks.staticContent}${state.WEBBackgroundURI}`;
    },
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
    headerEnabled(state) {
      return state.activeLinkParams.includes('h=1');
    },
    getPollResultsByIdLink(state) {
      const domainNameSuffix = {
        prod: '',
        staging: 'qa',
        preprod: 'pre',
        local: 'l'
      };
      return `https://vote${ domainNameSuffix[state.environment] }.excitem.com/api/poll/${state.pollId}/results`;
    },
    stayTunedLink(state) {
      const template = (state.stayTunedTemplate === 'custom')
        ? state.stayTunedTemplate + '?background=' + state.stayTunedBackground
        : state.stayTunedTemplate || 'spectrum';
      return `${state.basePath}play/stay-tuned-template/${template}`;
    },
    isDynamicLink(state) {
      return state.viewType === 'dynamic';
    },
    isVoteable(state) {
      return state.WEBVotingEnabled && (state.viewType === 'dynamic' ? state.isActive : true);
    },
    nextLink(state) {
      const getPlayLink = () =>
        `${state.templateLinks.playBase}${state.accountName ? `${state.accountName}/` : ''}`;

      var nextLink = '';
      var targetPollId = 0;
      const playLink = getPlayLink();
      if (state.selectedOption && state.selectedOption.nextLink && state.selectedOption.nextLinkType) {
        nextLink = `${state.selectedOption.nextLinkType === 'poll' ? playLink : ''}${state.selectedOption.nextLink}${state.selectedOption.nextLinkType === 'poll' ? `?${state.activeLinkParams}` : ''}`;
      } else {
        var nextType = state.WEBNextType || '';
        if (nextType === 'poll') {
          targetPollId = state.WEBNextPollId;
          nextLink = (targetPollId) ? `${playLink}${targetPollId}?${state.activeLinkParams}` : '';
        } else if (nextType === 'leaderboard') {
          nextLink = `${playLink}leaderboard?${state.activeLinkParams}`;
        } else if (nextType === 'callToAction') {
          targetPollId = state.pollId;
          nextLink = (targetPollId) ? `${playLink}${targetPollId}/message?${state.activeLinkParams}` : '';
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
    formattedWEBStoryLinkImage(state) {
      return (state.WEBStoryLinkImage && !state.WEBStoryLinkImage.lastIndexOf('http', 0) === 0)
        ? 'http://' + state.WEBStoryLinkImage
        : state.WEBStoryLinkImage;
    },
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
    SOCKET_RECONNECT(state, event) {
      console.error('WSS reconnect', event);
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
      if (state.generalLimit === 1) {
        state.selectedOption.selected = !state.selectedOption.selected;
      }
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
        optionImage,
        nextLink,
        nextLinkType
      }) => ({
        id,
        text,
        percent,
        image: image || optionImage,
        formattedImage: (image || optionImage) ? `${state.assetsLink}${image || optionImage}` : null,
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
      state.votingEnabled = true;
      state.votingComplete = false;
    },
    updateOptionsResult(state, data) {
      state.options = state.options.map((option) => {
        if (typeof data[option.id] === 'number') {
          option.percent = data[option.id] || 0;
        }
        return option;
      });
      console.log('updateOptionsResult', state.options, state.totalVotes);
    },
    updateOptionsResultFromVotes(state, votes) {
      const votedOptionIds = [];
      let numVotes = 0;
      state.options = state.options.map((option) => {
        if (typeof votes[option.id] === 'number') {
          votedOptionIds.push(option.id);
          option.percent = ((option.percent * state.totalVotes / 100) + votes[option.id]) / (state.totalVotes + votes[option.id]) * 100;
          state.totalVotes += votes[option.id];
          ++numVotes;
        }
        return option;
      });
      state.options = state.options.map((option) => {
        if (!votedOptionIds.includes(option.id)) {
          option.percent = (option.percent * (state.totalVotes - numVotes) / 100) / (state.totalVotes) * 100;
        }
        return option;
      });

      console.log('updateOptionsResultFromVotes', state.options, state.totalVotes);
    },
    computeDisplayPercentages(state) {
      let runningTotal = 0;
      let previousValue = 0;

      state.options = state.options.map((option) => {
        runningTotal += option.percent;
        option.displayPercent = Math.round(runningTotal);
        return option;
      });

      state.options = state.options.map((option) => {
        runningTotal = option.displayPercent;
        option.displayPercent -= previousValue;
        previousValue = runningTotal;
        return option;
      });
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
    savePollSettings({ getters, commit }, data) {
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
        options.forEach((option) => {
          const original = getters.getOptionById(option.id);
          if (!original) return;
          option.percentage = option.percentage || original.percent;
        });
        commit('setOptions', {
          options,
          WEBCorrectOptionId: settings.WEBCorrectOptionId,
          WEBShowCorrectOption: settings.WEBShowCorrectOption
        });
        commit('updatePollSettings', settings);
        commit('loadFont', {
          id: settings.fontId,
          provider: 'google'
        })
        commit('setLoaded');
      } catch (e) {
        // @todo: Sentry
        console.log('savePollSettings err', e);
      }
    },
    async loadPollSettings({ state, commit, dispatch }) {
      try {
        if ((state.previewData || {}).poll_setting) {
          dispatch('savePollSettings', {
            poll_setting: {
              WEBTemplateName: 'nextGen',
              WEBBackgroundURI: state.previewData.poll_setting.WEBBackgroundURI,
              fontId: state.previewData.poll_setting.fontId
            },
            poll_questions  : [{
              question: state.previewData.poll_questions[0].question,
              poll_options: state.previewData.poll_questions[0].poll_options
            }]
          });
        } else {
          const {
            data: {
              pollInfo
            }
          } = await axios.get(state.pollSettingsLink);
          if (!pollInfo || (!pollInfo.isActive && state.viewType === 'dynamic' && +pollInfo.id !== +state.lastWebPollId)) {
            return commit('setActive', false);
          }
          dispatch('savePollSettings', pollInfo);
        }
      } catch (e) {
        // @todo: Sentry
        console.log('loadPollSettings err', e);
      }
    },
    async loadPollResults({ commit, getters }) {
      try {
        const {
          data
        } = await axios.get(getters.getPollResultsByIdLink);
        if (!data) return;
        const {
          percentages,
          total
        } = data;
        commit('updateOptionsResult', percentages);
        commit('updateTotalVotes', total);
        commit('computeDisplayPercentages');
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
      if (!state.showMultiVote) {
        state.generalLimit === 1 && commit('disableVoting');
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
    completeVoting({ commit, state }) {
      state.generalLimit === 1 && commit('disableVoting');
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
        if (delta) {
          commit('updateOptionsResultFromVotes', set);
          commit('computeDisplayPercentages');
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
