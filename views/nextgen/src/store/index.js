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
    showTimer: false,
    showThankYou: false,
    showAnimatedBackground: false,
    showResults: false,
    showMultiVote: false,
    showAdmin: false,
    cornerStyle: 'round',
    fontProvider: 'google',
    fontId: 'Open Sans',
    stayTunedBackground: null,
    stayTunedTemplate: 'rainbow',
    fontLoaded: false,
    background: null,
    WEBBackgroundURI: "none",
    WEBCallToActionSelectedBackground: "none",
    WEBCallToActionText: "",
    WEBCorrectAnswerText: null,
    WEBNextLinkButtonTitle: null,
    WEBNextPollId: null,
    WEBNextType: "none",
    WEBTemplateName: "nextGen",
    WEBOnPollClosing: "results",
    WEBResultPageText: "Results",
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
    templateLinks: window.templateLinks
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
    accountName(state) {
      return state.accountName;
    },
    someSelected(state) {
      return state.options.some(({ selected }) => selected);
    },
    hasImages(state) {
      return state.options.some(({ image }) => image && image.length > 0);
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
      const selectedOption = state.options.find(({ id }) => id === optionId);
      selectedOption.selected = !selectedOption.selected;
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
    setOptions(state, options) {
      state.options = options;
    },
    setActive(state, active) {
      state.isActive = active;
    },
    setWebVotingEnabled(state, settings) {
      try {
        const {
          set: {
            poll_setting: {
              WEBVotingEnabled
            }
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
    setResults(state, data) {
      console.log('setResults', data);
    },
    updatePollSettingsOnLoad(state, data) {
      try {
        const {
          WEBVotingEnabled,
          WEBBackgroundURI,
          WEBShowCorrectOption,
          WEBCorrectOptionId,
          WEBCorrectAnswerText,
          WEBNextType,
          WEBNextPollId,
          WEBTemplateName,
          WEBStoryLinkURL,
          WEBStoryLinkImage,
          WEBStoryLinkText,
          WEBCallToActionText,
          WEBNextLinkButtonTitle,
          WEBOnPollClosing,
          WEBResultPageText,
          WEBResultsEnabled: showResults,
          WEBFontId: fontId,
          WEBFontProvider: fontProvider,
          WEBStayTunedBackground: stayTunedBackground,
          WEBStayTunedTemplate: stayTunedTemplate
        } = data;
        state.WEBVotingEnabled = WEBVotingEnabled;
        state.WEBBackgroundURI = WEBBackgroundURI;
        state.WEBShowCorrectOption = WEBShowCorrectOption;
        state.WEBCorrectOptionId = WEBCorrectOptionId;
        state.WEBCorrectAnswerText = WEBCorrectAnswerText;
        state.WEBNextType = WEBNextType;
        state.WEBNextPollId = WEBNextPollId;
        state.WEBTemplateName = WEBTemplateName;
        state.WEBStoryLinkURL = WEBStoryLinkURL;
        state.WEBStoryLinkImage = WEBStoryLinkImage;
        state.WEBStoryLinkText = WEBStoryLinkText;
        state.WEBCallToActionText = WEBCallToActionText;
        state.WEBNextLinkButtonTitle = WEBNextLinkButtonTitle;
        state.WEBOnPollClosing = WEBOnPollClosing;
        state.WEBResultPageText = WEBResultPageText;
        state.showResults = showResults;
        state.fontId = fontId;
        state.fontProvider = fontProvider;
        state.stayTunedBackground = stayTunedBackground;
        state.stayTunedTemplate = stayTunedTemplate;
      } catch (e) {
        // @todo: Sentry
        console.log('updatePollSettingsOnLoad err', e);
      }
    },
    updatePollSettingsOnEvent(state, data) {
      try {
        const {
          id: pollId,
          isActive: isActive,
          poll_questions: [{
            poll_options: options,
            question,
          }],
          poll_setting: {
            WEBBackgroundURI,
            WEBCallToActionSelectedBackground,
            WEBCallToActionText,
            WEBCorrectAnswerText,
            WEBCorrectOptionId,
            WEBNextLinkButtonTitle,
            WEBNextPollId,
            WEBNextType,
            WEBOnPollClosing,
            WEBResultPageText,
            WEBResultsEnabled: showResults,
            WEBShowCorrectOption,
            WEBStoryLinkImage,
            WEBStoryLinkText,
            WEBStoryLinkURL,
            WEBTemplateName,
            WEBVotingEnabled,
            fontId,
            fontProvider,
            stayTunedBackground,
            stayTunedTemplate
          }
        } = data;
        console.log('updatePollSettingsOnEvent', pollId, state.pollId);
        state.oldPollId = state.pollId;
        state.pollId = pollId;
        state.isActive = isActive;
        state.question = question;
        state.options = options.map(({
          id,
          nextLink,
          nextLinkType,
          optionImage: image,
          optionText: text
        }) => ({
          id,
          nextLink,
          nextLinkType,
          image,
          text,
          percent: 0,
          selected: false,
          correct: id === WEBCorrectOptionId
        }));
        state.WEBBackgroundURI = WEBBackgroundURI;
        state.WEBCallToActionSelectedBackground = WEBCallToActionSelectedBackground;
        state.WEBCallToActionText = WEBCallToActionText;
        state.WEBCorrectAnswerText = WEBCorrectAnswerText;
        state.WEBNextLinkButtonTitle = WEBNextLinkButtonTitle;
        state.WEBNextPollId = WEBNextPollId;
        state.WEBNextType = WEBNextType;
        state.WEBOnPollClosing = WEBOnPollClosing;
        state.WEBResultPageText = WEBResultPageText;
        state.showResults = showResults;
        state.WEBShowCorrectOption = WEBShowCorrectOption;
        state.WEBStoryLinkImage = WEBStoryLinkImage;
        state.WEBStoryLinkText = WEBStoryLinkText;
        state.WEBStoryLinkURL = WEBStoryLinkURL;
        state.WEBTemplateName = WEBTemplateName;
        state.WEBVotingEnabled = WEBVotingEnabled;
        state.fontId = fontId;
        state.fontProvider = fontProvider;
        state.stayTunedBackground = stayTunedBackground;
        state.stayTunedTemplate = stayTunedTemplate;
      } catch (e) {
        // @todo: Sentry
        console.log('setNewActivePoll err', e);
      }
    }
  },
  actions: {
    async loadPollSettings(context) {
      try {
        const {
          data: {
            pollInfo: {
              id: pollId,
              poll_questions: [{
                  question,
                  poll_options: options
              }],
              poll_setting: settings
            }
          }
        } = await axios.get(context.getters.getPollSettingsByIdLink);
        context.commit('setPollId', pollId);
        context.commit('setQuestion', question);
        context.commit('setOptions', options.map(({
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
          correct: settings.WEBCorrectOptionId === id
        })));
        context.commit('updatePollSettingsOnLoad', settings);
        context.commit('setLoaded');
      } catch (e) {
        // @todo: Sentry
        console.log('loadPollSettings err', e);
      }
    },
    toggleSetting(context, key, override = null) {
      context.commit('toggleSetting', key, override);
    },
    timeExpired(context) {
      context.commit('disableVoting');
    },
    async vote(context, optionId) {
      context.commit('toggleVote', optionId);
      if(!context.state.showMultiVote) {
        context.commit('disableVoting');

        await this.$recaptchaLoaded();
        const recaptchaToken = await this.$recaptcha('vote');

        await axios
          .post(context.state.templateLinks.submitVote, {
            id: optionId,
            pollId: context.state.pollId,
            accountName: context.state.accountName,
            count: 1,
            userCookie: new UserToken().getByPollId(context.state.pollId),
            recaptchaToken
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
    setBackground(context, background) {
      context.commit('setBackground', background);
    },
    setFeedback(context, data) {
      console.log('setFeedback', data);
      // @todo: Future support
    },
    setResults(context, data) {
      context.commit('setResults', data.payload);
    },
    updatePollSettings(context, data) {
      console.log('updatePollSettingsOnEvent', data);
      if(!data.payload.delta) {
        context.commit('updatePollSettingsOnEvent', data.payload);
      } else {
        context.commit('setWebVotingEnabled', data.payload);
      }
    },
    setNewActivePoll(context, data) {
      console.log('setNewActivePoll', data);
      if(!data.payload) {
        context.commit('setActive', false);
      } else {
        context.commit('updatePollSettingsOnEvent', data.payload);
      }
    }
  },
  modules: {
  }
})
