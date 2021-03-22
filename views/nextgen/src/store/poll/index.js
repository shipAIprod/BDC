import WebFont from 'webfontloader';
import axios from 'axios';
import UserToken from '../../classes/UserToken';

export default {
  namespaced: true,
  state: {
    pollId: null,
    oldPollId: null,
    isActive: true,
    question: '',
    options: [],
    feedback: '',
    totalVotes: 0,
    showTimer: false,
    showThankYou: true,
    showAnimatedBackground: false,
    showAdmin: false,
    cornerStyle: 'round',
    fontProvider: 'google',
    generalLimit: 1,
    fontId: 'Open Sans',
    questionTextColor: '#FFFFFF',
    answerBackgroundColor: '#FFFFFF',
    answerTextColor: '#FFFFFF',
    WEBIsHorizontal: false,
    WEBMultiSelect: false,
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
    pollType: null,
    WEBOnPollClosing: 'tuned',
    WEBResultPageText: 'Results',
    WEBShowCorrectOption: false,
    WEBStoryLinkImage: null,
    WEBStoryLinkText: null,
    WEBStoryLinkURL: null,
    WEBVotingEnabled: true,
    WEBResultsEnabled: true,
    submitButtonText: 'Vote',
    thankYouMessage: 'Thank you for your vote',

    loaded: false,
    votingEnabled: true,
    votingComplete: false,
    resetEnabled: false,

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
    previewData: window.previewData,
    isFreeAccount: false,
    group: '',
    trustedDomains: []
  },
  getters: {
    showMultiVote(state) {
      return state.WEBMultiSelect;
    },
    getOptionById: (state) => (id) => {
      return state.options.find((option) => option.id === id);
    },
    backgroundURL(state) {
      return (state.WEBBackgroundURI || '') === 'none' ? '' : `${(state.WEBBackgroundURI || '').includes('http') ? '' : state.templateLinks.staticContent}${state.WEBBackgroundURI}`;
    },
    selectedOptions(state) {
      return state.options.filter(({selected}) => selected);
    },
    selectedMaxOptions(state) {
      const selectedOptions = state.options.filter(({selected}) => selected);
      return state.generalLimit === selectedOptions.length;
    },
    fontFamilyCSS(state) {
      return `${state.fontId}`;
    },
    pollId(state) {
      return state.pollId;
    },
    playLink(state) {
      return `${state.templateLinks.playBase}${state.accountName ? `${state.accountName}/` : ''}`;
    },
    oldPollId(state) {
      return state.oldPollId;
    },
    templateName(state) {
      return state.WEBTemplateName;
    },
    pollType(state) {
      return state.pollType;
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
      return `https://vote${domainNameSuffix[state.environment]}.excitem.com/api/poll/${state.pollId}/results`;
    },
    stayTunedLink(state) {
      const template = (state.stayTunedTemplate === 'custom') ?
        state.stayTunedTemplate + '?background=' + state.stayTunedBackground :
        state.stayTunedTemplate || 'spectrum';
      return `${state.basePath}play/stay-tuned-template/${template}`;
    },
    isDynamicLink(state) {
      return state.viewType === 'dynamic';
    },
    isVoteable(state) {
      return state.WEBVotingEnabled && (state.viewType === 'dynamic' ? state.isActive : true);
    },
    getFeedback(state) {
      return state.feedback;
    },
    nextLink(state, {playLink}) {
      let nextLink = '';
      let targetPollId = 0;
      const nextType = state.WEBNextType || '';
      if (nextType === 'poll') {
        targetPollId = state.WEBNextPollId;
        nextLink = (targetPollId) ? `${playLink}${targetPollId}?${state.activeLinkParams}` : '';
      } else if (nextType === 'leaderboard') {
        nextLink = `${playLink}leaderboard?${state.activeLinkParams}`;
      } else if (nextType === 'callToAction') {
        targetPollId = state.pollId;
        nextLink = (targetPollId) ? `${playLink}${targetPollId}/message?${state.activeLinkParams}` : '';
      }
      return nextLink;
    },
    accountName(state) {
      return state.accountName;
    },
    formattedWEBStoryLinkImage(state) {
      return (state.WEBStoryLinkImage && state.WEBStoryLinkImage.lastIndexOf('http', 0) === -1) ?
        'http://' + state.WEBStoryLinkImage :
        state.WEBStoryLinkImage;
    },
    formattedWEBStoryLinkURL(state) {
      return (state.WEBStoryLinkURL && state.WEBStoryLinkURL.lastIndexOf('http', 0) === -1) ?
        'http://' + state.WEBStoryLinkURL :
        state.WEBStoryLinkURL;
    },
    submitButtonText(state) {
      return state.submitButtonText;
    },
    thankYouMessage(state) {
      return state.thankYouMessage;
    },
    isFeedbackPoll(state) {
      return ['wordCloud', 'qa'].includes(state.pollType);
    }
  },
  mutations: {
    // SOCKET_ONOPEN(state) {
    //   console.log('wss open');
    //   state.websocketConnected = true;
    // },
    // SOCKET_ONCLOSE(state) {
    //   console.log('wss close');
    //   state.websocketConnected = false;
    // },
    // SOCKET_ONERROR(state, event) {
    //   console.error('WSS error', event);
    // },
    // SOCKET_RECONNECT(state, event) {
    //   console.log('WSS reconnect', event);
    // },
    toggleSetting(state, key, override) {
      state[key] = typeof override === 'boolean' ? override : !state[key];
    },
    disableVoting(state) {
      state.votingEnabled = false;
    },
    enableVoting(state) {
      state.votingEnabled = true;
    },
    setResetEnabled(state, value) {
      state.resetEnabled = value;
    },
    completeVoting(state) {
      state.votingComplete = true;
    },
    toggleSelection(state, optionId) {
      const selectedOption = state.options.find(({id}) => id === optionId);
      selectedOption.selected = !selectedOption.selected;
    },
    setCornerStyle(state, cornerStyle) {
      ['round', 'square'].includes(cornerStyle) ?
        state.cornerStyle = cornerStyle :
        state.cornerStyle = 'round';
    },
    setPollId(state, pollId) {
      state.oldPollId = state.pollId;
      state.pollId = pollId;
    },
    setQuestion(state, question) {
      state.question = question;
    },
    setIsFreeAccount(state, value) {
      state.isFreeAccount = value;
    },
    setOptions(state, {options, WEBCorrectOptionId, WEBShowCorrectOption, playLink}) {
      state.options = options.map(
        ({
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
          nextLink: nextLink && nextLinkType ? `${nextLinkType === 'poll' ? playLink : ''}${nextLink}${nextLinkType === 'poll' ? `?${state.activeLinkParams}` : ''}` : '',
          selected: false,
          correct: WEBCorrectOptionId === id && WEBShowCorrectOption
        }));
    },
    setActive(state, active) {
      state.isActive = active;
    },
    setPollType(state, type) {
      state.pollType = type;
    },
    setSubmitButtonText(state, value) {
      state.submitButtonText = value;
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
    setTrustedDomains(state, domains) {
      state.trustedDomains = domains;
    },
    loadFont(state, font) {
      if (state.group === 'bbl') {
        font.provider = 'custom';
        font.url = 'static/nextgen/webfonts/FordAntenna.css';
        font.id = 'Ford Antenna';
      }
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
      switch (font.provider) {
        case 'google':
          data[font.provider] = {
            families: [font.id]
          };
          break;
        case 'custom':
          data[font.provider] = {
            urls: [font.url]
          }
          state.fontId = font.id;
          state.fontProvider = font.provider;
          state.fontLoaded = true;
          break;
      }
      WebFont.load(data);
    },
    setLoaded(state, {isFeedbackType}) {
      state.loaded = true;
      state.votingEnabled = !isFeedbackType;
      state.votingComplete = false;
      state.resetEnabled = false;
      state.feedback = '';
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
      for (const optionId in votes) {
        state.options = state.options.map((option) => {
          if (option.id === +optionId) {
            option.percent = ((option.percent * state.totalVotes / 100) + votes[optionId]) / (state.totalVotes + votes[optionId]) * 100;
            state.totalVotes += votes[optionId];
          }
          return option;
        });
        state.options = state.options.map((option) => {
          if (option.id !== +optionId) {
            option.percent = (option.percent * (state.totalVotes - votes[optionId]) / 100) / (state.totalVotes) * 100;
          }
          return option;
        });
      }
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
    },
    updatePollSettings(state, data) {
      Object.assign(state, data);
    },
    setFeedback(state, value) {
      state.feedback = value;
    },
    setThankYouMessage(state, value) {
      state.thankYouMessage = value;
    },
    setGroup(state, name) {
      state.group = name;
    }
  },
  actions: {
    savePollSettings({getters, commit}, data) {
      try {
        const {
          id: pollId,
          type,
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
        commit('setPollType', type);
        if (getters.isFeedbackPoll) {
          commit('setThankYouMessage', 'Thank you for your feedback');
          commit('setSubmitButtonText', 'Submit');
        }
        commit('setOptions', {
          options,
          WEBCorrectOptionId: settings.WEBCorrectOptionId,
          WEBShowCorrectOption: settings.WEBShowCorrectOption,
          playLink: getters.playLink
        });
        commit('updatePollSettings', settings);
        commit('loadFont', {
          id: settings.fontId,
          provider: 'google'
        });
        commit('setLoaded', {isFeedbackType: getters.isFeedbackPoll});
      } catch (e) {
        // @todo: Sentry
        console.log('savePollSettings err', e);
      }
    },
    async loadPollSettings({state, commit, dispatch}) {
      try {
        if ((state.previewData || {}).poll_setting) {
          dispatch('savePollSettings', {
            type: state.previewData.type,
            poll_setting: {
              WEBTemplateName: 'nextGen',
              WEBBackgroundURI: state.previewData.poll_setting.WEBBackgroundURI,
              fontId: state.previewData.poll_setting.fontId,
              WEBIsHorizontal: state.previewData.poll_setting.WEBIsHorizontal,
              WEBMultiSelect: state.previewData.poll_setting.WEBMultiSelect,
              questionTextColor: state.previewData.poll_setting.questionTextColor,
              answerBackgroundColor: state.previewData.poll_setting.answerBackgroundColor,
              answerTextColor: state.previewData.poll_setting.answerTextColor,
              cornerStyle: state.previewData.poll_setting.cornerStyle
            },
            poll_questions: [{
              question: state.previewData.poll_questions[0].question,
              poll_options: state.previewData.poll_questions[0].poll_options
            }]
          });
          commit('setIsFreeAccount', true);
        } else {
          const {
            data: {
              pollInfo,
              isFreeAccount
            }
          } = await axios.get(state.pollSettingsLink);
          if (!pollInfo || (!pollInfo.isActive && state.viewType === 'dynamic' && +pollInfo.id !== +state.lastWebPollId)) {
            return commit('setActive', false);
          }
          dispatch('savePollSettings', pollInfo);
          commit('setIsFreeAccount', isFreeAccount);
        }
      } catch (e) {
        // @todo: Sentry
        console.log('loadPollSettings err', e);
      }
    },
    async loadPollResults({commit, getters}) {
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
    async loadTrustedDomains({ commit, state }) {
      try {
        const {
          data
        } = await axios.get(state.templateLinks.trustedDomainsURL);
        if (!data) return;
        commit('setTrustedDomains', data.map((d) => d.url));
      } catch (e) {
        // @todo: Sentry
        console.log('loadTrustedDomains err', e);
      }
    },
    toggleSetting({commit}, key, override = null) {
      commit('toggleSetting', key, override);
    },
    timeExpired({commit}) {
      commit('disableVoting');
    },
    async vote({dispatch, getters, state}, {recaptchaToken, registerVote}) {
      dispatch('completeVoting');
      const options = getters.selectedOptions;
      try {
        for (const {id: optionId} of options) {
          const data = {
            id: optionId,
            pollId: state.pollId,
            accountName: state.accountName,
            count: 1,
            userCookie: new UserToken().getByPollId(state.pollId),
            recaptchaToken
          };
          await axios.post(state.templateLinks.submitVote, data);
          await registerVote(data);
        }
      } catch (e) {
        console.log('e', e); // @todo
      }
    },
    async submitFeedback({dispatch, state}) {
      dispatch('completeVoting');

      await axios.post(state.templateLinks.submitFeedback, {
        pollId: state.pollId,
        message: state.feedback,
        voterId: new UserToken().getByPollId(state.pollId)
      });
    },
    completeVoting({commit, state}) {
      state.generalLimit === 1
        ? commit('disableVoting')
        : commit('setResetEnabled', true);
      commit('completeVoting');
    },
    setCornerStyle({commit}, cornerStyle) {
      commit('setCornerStyle', cornerStyle);
    },
    loadFont({commit}, font) {
      commit('loadFont', font);
    },
    setBackground({commit}, background) {
      commit('setBackground', background);
    },
    setFeedback(context, data) {
      console.log('setFeedback', data);
      // @todo: Future support
    },
    setResults({commit}, data) {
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
          for (let optionId in percentages) {
            results[+optionId.replace('id', '')] = percentages[optionId];
          }
          commit('updateOptionsResult', results);
          commit('updateTotalVotes', total);
          commit('computeDisplayPercentages');
        }
      } catch (e) {
        // @todo: Sentry
        console.log('setResults err', e);
      }
    },
    updatePollSettings({dispatch, commit}, data) {
      try {
        const {
          payload: {
            delta,
            set
          }
        } = data;

        if (delta) {
          commit('setWebVotingEnabled', set);
        } else {
          dispatch('savePollSettings', set);
          dispatch('loadPollResults');
        }
      } catch (e) {
        // @todo: Sentry
        console.log('updatePollSettings err', e);
      }
    },
    setNewActivePoll({dispatch, commit}, data) {
      if (!data.payload) {
        commit('setActive', false);
      } else {
        dispatch('savePollSettings', data.payload);
        dispatch('loadPollResults');
      }
    },
    resetVoting({commit, getters}) {
      commit('setLoaded', {isFeedbackType: getters.isFeedbackPoll});
    },
    getGroup({ commit }) {
      const params = new URLSearchParams(window.location.search);
      const group = params.get('group') || '';
      commit('setGroup', group);
    }
  }
};
