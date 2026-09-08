/* eslint-disable */
import Vue from 'vue';
import WebFont from 'webfontloader';
import axios from 'axios';
import * as Sentry from '@sentry/vue';
import UserToken from '../../classes/UserToken';
import utils from '../../utils';

const state = {
  pollId: null,
  oldPollId: null,
  isActive: true,
  question: '',
  description: '',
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
  answerBorderColor: '#FFFFFF',
  answerBackgroundColor: 'FFFFFF00',
  answerTextColor: '#FFFFFF',
  hoverAnswerBackgroundColor: '#FFFFFF00',
  hoverAnswerTextColor: '#FFFFFF',
  WEBIsHorizontal: false,
  WEBMultiSelect: false,
  stayTunedBackground: null,
  stayTunedTemplate: 'spectrum',
  fontLoaded: false,
  background: null,
  WEBBackgroundURI: 'none',
  WEBHeaderImageURI: 'none',
  WEBHeaderVideoURL: null,
  WEBHeaderMediaType: 'image',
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
  WEBCanSkip: false,
  WEBTimeLimit: -1,
  WEBStoryLinkImage: null,
  WEBStoryLinkText: null,
  WEBStoryLinkURL: null,
  WEBAnswerFeedbackEnabled: false,
  WEBCorrectAnswerFeedback: null,
  WEBIncorrectAnswerFeedback: null,
  WEBAnswerFeedbackURL: null,
  WEBAnswerFeedbackURLLabel: null,
  lastAnswerCorrect: false,
  twitterEnabled: false,
  facebookEnabled: false,
  smsEnabled: false,
  WEBVotingEnabled: true,
  WEBResultsEnabled: true,
  submitButtonText: 'Vote',
  thankYouMessage: 'Thank you',
  websocketSetup: false,
  loaded: false,
  componentsLoaded: false,
  votingEnabled: true,
  votingComplete: false,
  type: 'poll',
  presentationBackground: '',
  resetEnabled: false,
  position: 0,
  hasNextPoll: true,
  endedTimers: JSON.parse(localStorage.getItem('endedTimers') || '{}'),
  next: false,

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
  revision: window.revision || 0,
  audienceQaEnabled: window.audienceQaEnabled,
  audienceQaLink: window.audienceQaLink,
  templateLinks: window.templateLinks,
  dynamicLink: window.dynamicLink,
  pollSettingsLink: window.pollSettingsLink,
  previewData: window.previewData,
  brandingTemplateConfig: window.brandingTemplateConfig || null,
  permissions: window.permissions,
  captchaEnabled: window.captchaEnabled,
  isFreeAccount: false,
  group: '',
  trustedDomains: [],
  wordCloudData: [],
  qaData: [],
  colorCache: {},
  qaListURL: '',
  wordCloudListURL: '',
  brandingName: '',
  brandingImage: '',
  brandingLink: '',
  logo: '',
  features: {},
  showOptionModal: false,
  optionActionText: '',
  voteLimitReached: false,
  pollGroupId: null,
  pollGroupQuestions: [],
  currentQuestionIndex: 0,
  voteExists: false,
  resultsBaselineLoaded: false,
  pendingResultsDeltas: [],
  pendingResultsFlushTimer: null,
  resultsDiagnostics: {
    messagesReceived: 0,
    batchesApplied: 0,
    totalVotesApplied: 0,
    lastReceivedAt: null
  },
  randomize: true,
  correctOrder: false,
  restrictedValidationEnabled: false,
  restrictedValidationCount: null,
};

const initialStateCopy = JSON.parse(JSON.stringify(state));

const resolveFeedbackAccountName = async ({ accountName, state, rootState }) => {
  const resolvedFromStore = accountName || ((rootState.user || {}).accountName) || state.accountName;
  if (resolvedFromStore) return resolvedFromStore;
  if (!(state.templateLinks || {}).userData) return '';

  try {
    const { data } = utils.embedCode()
      ? await axios.get(`${state.templateLinks.userData}?eId=${utils.embedCode()}`)
      : await axios.get(state.templateLinks.userData, {
          headers: {
            Authorization: `Bearer ${utils.token()}`
          }
        });
    return (data || {}).accountName || '';
  } catch (e) {
    return '';
  }
};

const normalizeFeedbackAnswer = (value) => String(value || '').trim().toLowerCase();

/** WEB `selectedTemplate` values that load the NextGen play portal (same UX as `nextGen`). */
const NEXTGEN_PORTAL_PLAY_TEMPLATE_NAMES = new Set([
  'nextGen',
  'branded',
  'general',
  'generalOrange',
  'generalWithImages',
  'multipleNBC',
  'generalActionnews',
]);

export function usesNextGenPlayPortal(templateName) {
  return Boolean(
    templateName && NEXTGEN_PORTAL_PLAY_TEMPLATE_NAMES.has(templateName)
  );
}

export default {
  namespaced: true,
  state,
  getters: {
    pollWebsocketRequests(state) {
      const connectionRequests = [{
        action: 'join',
        groupName: `/poll:${state.pollId}`
      }];
      state.oldPollId && connectionRequests.push({
        action: 'leave',
        groupName: `/poll:${state.oldPollId}`
      });
      return connectionRequests;
    },
    isPollGroupMode(state) {
      return !!state.accountName;
    },
    isPollGroupPresentation(state) {
      return state.pollGroupQuestions.length > 1;
    },
    pollGroupQuestionCount(state) {
      return state.pollGroupQuestions.length;
    },
    currentQuestionNumber(state) {
      return state.currentQuestionIndex + 1;
    },
    hasNextQuestion(state) {
      return state.currentQuestionIndex < state.pollGroupQuestions.length - 1;
    },
    hasPreviousQuestion(state) {
      return state.currentQuestionIndex > 0;
    },
    showMultiVote(state) {
      return state.WEBMultiSelect;
    },
    getOptionById: (state) => (id) => {
      return state.options.find((option) => option.id === id);
    },
    backgroundStyle(state) {
      const uri = (state.WEBBackgroundURI || '').trim();
      if (!uri || uri === 'none') return null;
      if (/^#([A-Fa-f0-9]{8}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(uri)) {
        return { backgroundColor: uri };
      }
      const url = uri.includes('http') ? uri : `${state.templateLinks.staticContent}${uri}`;
      return { backgroundImage: `url('${url}')` };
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
      return (state.activeLinkParams || '').includes('h=1');
    },
    getPollResultsByIdLink(state) {
      const baseUrl = process.env.VUE_APP_API_URL || '';
      const environment = process.env.VUE_APP_ENVIRONMENT || '';
      const pathSuffix = environment !== 'local' ? '/s' : '';
      return `${baseUrl}${pathSuffix}/api/poll/${state.pollId}/results`;
    },
    unauthorizedLink(state) {
      const template = (state.stayTunedTemplate === 'custom')
        ? state.stayTunedTemplate + '?background=' + state.stayTunedBackground
        : state.stayTunedTemplate || 'spectrum';
      const group = (state.stayTunedTemplate === 'custom') ? `&group=${state.group}` : `?group=${state.group}`;
      return `${process.env.VUE_APP_API_URL}${process.env.VUE_APP_ENVIRONMENT !== 'local' ? '/s' : ''}/play/unauthorized-template/${template}${group}`;
    },
    stayTunedLink(state) {
      const template = (state.stayTunedTemplate === 'custom')
        ? state.stayTunedTemplate + '?background=' + state.stayTunedBackground
        : state.stayTunedTemplate || 'spectrum';
      const group = (state.stayTunedTemplate === 'custom') ? `&group=${state.group}` : `?group=${state.group}`;
      return `${process.env.VUE_APP_API_URL}${process.env.VUE_APP_ENVIRONMENT !== 'local' ? '/s' : ''}/play/stay-tuned-template/${template}${group}`;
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
    resultsStale(state) {
      if (state.viewType !== 'presentation' || !state.pollId) return false;
      const d = state.resultsDiagnostics;
      if (!d.lastReceivedAt || d.messagesReceived === 0) return false;
      return (Date.now() - d.lastReceivedAt) > 5000;
    },
    resultsNeverReceived(state) {
      if (state.viewType !== 'presentation' || !state.pollId) return false;
      return state.resultsDiagnostics.messagesReceived === 0;
    },
    wordCloudData(state) {
      return state.wordCloudData;
    },
    qaData(state) {
      return state.qaData;
    },
    nextLink(state, { playLink }) {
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
    isLastAnswerCorrect(state) {
      return state.lastAnswerCorrect;
    },
    submitButtonText(state) {
      return state.submitButtonText;
    },
    thankYouMessage(state) {
      return state.thankYouMessage;
    },
    isFeedbackPoll(state) {
      return ['wordCloud', 'qa'].includes(state.pollType);
    },
    captchaEnabled(state) {
      return state.captchaEnabled;
    },
    options(state) {
      return state.options;
    },
    presentationBackground(state) {
      return state.presentationBackground;
    },
    isTimerEnded(state) {
      if (state.pollId == null || state.endedTimers[state.pollId] === undefined) {
        return false;
      }
      return Number(state.endedTimers[state.pollId]) === Number(state.revision);
    },
    randomize(state) {
      return state.randomize != null ? state.randomize : true;
    },
    correctOrder(state) {
      return state.correctOrder;
    },
    restrictedValidationEnabled(state) {
      return state.restrictedValidationEnabled;
    },
    restrictedValidationCount(state) {
      return state.restrictedValidationCount;
    }
  },
  mutations: {
    toggleSetting(state, key, override) {
      state[key] = typeof override === 'boolean' ? override : !state[key];
    },
    disableVoting(state) {
      state.votingEnabled = false;
    },
    showNext(state) {
      state.next = true;
    },
    disableNext(state) {
      state.next = false
    },
    setAccountName(state, accountName) {
      state.accountName = accountName;
    },
    setPollGroupId(state, pollGroupId) {
      state.pollGroupId = pollGroupId;
    },
    setPollGroupQuestions(state, questions) {
      state.pollGroupQuestions = questions;
    },
    setCurrentQuestionIndex(state, index) {
      state.currentQuestionIndex = index;
    },
    setEJSVariables(state, {
      templateName,
      staticContentLink,
      assetsLink,
      accountName,
      activeLinkParams,
      wsOrigin,
      wsPath,
      environment,
      basePath,
      viewType,
      lastWebPollId,
      audienceQaEnabled,
      audienceQaLink,
      templateLinks,
      dynamicLink,
      pollSettingsLink,
      previewData,
      permissions,
      captchaEnabled,
      gamificationLinks,
      revision,
      brandingTemplateConfig
    }) {
      state.templateName = templateName;
      state.staticContentLink = staticContentLink;
      state.assetsLink = assetsLink;
      state.accountName = accountName;
      state.activeLinkParams = activeLinkParams;
      state.wsOrigin = wsOrigin;
      state.wsPath = wsPath;
      state.environment = environment;
      state.basePath = basePath;
      state.viewType = viewType;
      state.lastWebPollId = lastWebPollId;
      state.revision = revision;
      state.audienceQaEnabled = audienceQaEnabled;
      state.audienceQaLink = audienceQaLink;
      state.templateLinks = templateLinks;
      state.dynamicLink = dynamicLink;
      state.pollSettingsLink = pollSettingsLink;
      state.previewData = previewData;
      state.permissions = permissions;
      state.captchaEnabled = captchaEnabled;
      state.gamificationLinks = gamificationLinks;
      state.brandingTemplateConfig = brandingTemplateConfig || null;

      const userToken = new UserToken();
      if (revision !== userToken.getRevision(lastWebPollId)) {
        userToken.clearTokens(lastWebPollId);
      }
      if (lastWebPollId && state.endedTimers[lastWebPollId] !== undefined
        && Number(state.endedTimers[lastWebPollId]) !== Number(revision)) {
        Vue.delete(state.endedTimers, lastWebPollId);
        localStorage.setItem('endedTimers', JSON.stringify(state.endedTimers));
      }
    },
    setWebsocketSetup(state) {
      state.websocketSetup = true;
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
    setLastAnswerCorrect(state, value) {
      state.lastAnswerCorrect = value;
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
      if (state.pollId !== state.oldPollId) {
        state.resultsBaselineLoaded = false;
        if (state.pendingResultsFlushTimer) {
          clearTimeout(state.pendingResultsFlushTimer);
          state.pendingResultsFlushTimer = null;
        }
        state.pendingResultsDeltas = [];
        state.resultsDiagnostics = { messagesReceived: 0, batchesApplied: 0, totalVotesApplied: 0, lastReceivedAt: null };
      }
    },
    setQuestion(state, question) {
      state.question = question;
    },
    setDescription(state, description) {
      state.description = description;
    },
    setPresentationBackground(state, background) {
      state.presentationBackground = background;
    },
    setIsFreeAccount(state, value) {
      state.isFreeAccount = value;
    },
    setVoteExists(state, value) {
      state.voteExists = value;
    },
    setBrandingName(state, brandingName) {
      state.brandingName = brandingName;
    },
    setBrandingImage(state, brandingImage) {
      state.brandingImage = brandingImage;
    },
    setBrandingLink(state, brandingLink) {
      state.brandingLink = brandingLink;
    },
    setLogo(state, logo) {
      state.logo = logo;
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
           nextLinkType,
           order,
           correctRank
         }) => ({
          id,
          text,
          order,
          correctRank,
          percent,
          image: image || optionImage,
          formattedImage: (image || optionImage) ? `${state.assetsLink}${image || optionImage}` : null,
          nextLinkType,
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
    setPosition(state, position) {
      state.position = position;
    },
    setNextPoll(state, hasNext) {
      state.hasNextPoll = hasNext;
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
        Sentry.captureException(e);
      }
    },
    setBackground(state, background) {
      state.background = background;
    },
    setTrustedDomains(state, domains) {
      state.trustedDomains = domains;
    },
    setWordCloudListURL(state, accountName) {
      state.wordCloudListURL = `${state.templateLinks.userBase}/${accountName}/poll/${state.pollId}/wordcloud`;
    },
    setQaListURL(state, accountName) {
      state.qaListURL = `${state.templateLinks.userBase}/${accountName}/poll/${state.pollId}/qa`;
    },
    setFeatures(state, features) {
      state.features = features;
    },
    setWordCloudData(state, { data, init }) {
      if (init) {
        state.wordCloudData = data;
        return;
      }
      state.wordCloudData = Object.values([
        ...state.wordCloudData,
        ...data.filter(({ state }) => state !== 'profane')
        ]
        .reduce((r, e) => {
          const key = e.message || e.tag;
          if (!r[key]) {
            r[key] = { tag: e.message || e.tag, weight: e.weight || 1 };
          } else {
            r[key].weight += 1;
          }
          return r;
        }, {}));
    },
    setQaData(state, { data, init }) {
      const randomColor = (id) => {
        const r = () => Math.floor(256 * Math.random());
        return state.colorCache[id] || (state.colorCache[id] = `rgb(${r()}, ${r()}, ${r()})`);
      };
      state.qaData = [
        ...data
          .filter(({ state }) => state !== 'profane')
          .map((question) => ({
            ...question,
            color: randomColor(question.author)
          })),
        ...(!init ? state.qaData : [])
      ];
    },
    removeFeedback(state, data) {
      if (state.pollType === 'qa') {
        const index = state.qaData.findIndex(({ feedbackId }) => feedbackId === data.feedbackId);
        index !== -1 && state.qaData.splice(index, 1);
      } else if (state.pollType === 'wordCloud') {
        state.wordCloudData.map((feedback) => {
          if (feedback.tag === (data.feedback || {}).message && feedback.weight) {
            if (feedback.weight > 1) {
              --feedback.weight;
            } else {
              const index = state.wordCloudData.findIndex(({ tag }) => tag === (data.feedback || {}).message);
              index !== -1 && state.wordCloudData.splice(index, 1);
            }
          }
          return feedback;
        });
      }
    },
    loadFont(state, font) {
      switch (state.group) {
        case 'bbl':
          font.provider = 'custom';
          font.url = 'static/nextgen/webfonts/FordAntenna.css';
          font.id = 'Ford Antenna';
          break;
        case 'cryms':
          font.id = 'Oswald';
          break;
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
            families: [`${font.id}:300,400,500,600,700`]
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
    setLoaded(state, { isFeedbackType }) {
      state.loaded = true;
      state.next = false;
      state.votingEnabled = !isFeedbackType;
      state.votingComplete = false;
      state.lastAnswerCorrect = false;
      state.resetEnabled = false;
      state.feedback = '';
    },
    setComponentsLoaded(state, value) {
      state.componentsLoaded = value;
    },
    updateOptionsResult(state, data) {
      const counts = data.counts || {};
      state.options = state.options.map((option) => {
        if (typeof data[option.id] === 'number') {
          option.percent = data[option.id] || 0;
        }
        const count = typeof counts[option.id] === 'number'
          ? counts[option.id]
          : (typeof counts[String(option.id)] === 'number'
            ? counts[String(option.id)]
            : counts[`id${option.id}`]);
        if (typeof count === 'number') {
          Vue.set(option, 'count', count);
        }
        return option;
      });
    },
    updateRankingOptionsResult(state, options) {
      state.options = state.options.map((option) => {
        const rankingOption = options.find(opt => opt.id === option.id);
        if (rankingOption) {
          option.percent = rankingOption.percentage != null ? rankingOption.percentage : 0;
          if (typeof rankingOption.count === 'number') {
            Vue.set(option, 'count', rankingOption.count);
          }
        }
        return option;
      });
    },
    updateOptionsResultFromVotes(state, votes) {
      for (const optionId in votes) {
        if (!state.options.some(opt => opt.id === +optionId)) {
          delete votes[optionId];
        }
      }

      const oldTotal = state.totalVotes;
      const newVotes = Object.values(votes).reduce((res, curr) => res + curr, 0);
      const newTotal = oldTotal + newVotes;

      for (const opt of state.options) {
        const optionId = Object.keys(votes).find(id => opt.id === +id);

        // Fix NaN issue when oldTotal is 0 or opt.percent is NaN/undefined
        const currentPercent = opt.percent || 0;
        const votesBefore = typeof opt.count === 'number'
          ? opt.count
          : Math.round((currentPercent / 100) * oldTotal);

        if (optionId) {
          const votesAfter = votesBefore + votes[optionId];
          opt.percent = (votesAfter / newTotal) * 100;
          opt.count = votesAfter;
        } else {
          opt.percent = (votesBefore / newTotal) * 100;
          opt.count = votesBefore;
        }
      }
      state.totalVotes = newTotal;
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
    setResultsBaselineLoaded(state, value) {
      state.resultsBaselineLoaded = value;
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
    },
    setOptionActionText(state, text) {
      state.showOptionModal = !!text;
      state.optionActionText = text;
    },
    setVizualizationType(state, vizualizationType) {
      state.vizualizationType = vizualizationType;
    },
    endTimer(state) {
      Vue.set(state.endedTimers, state.pollId, state.revision);
      localStorage.setItem('endedTimers', JSON.stringify(state.endedTimers));
    },
    clearEndedTimer(state, pollId) {
      const id = pollId || state.pollId;
      if (id && state.endedTimers[id] !== undefined) {
        Vue.delete(state.endedTimers, id);
        localStorage.setItem('endedTimers', JSON.stringify(state.endedTimers));
      }
    },
  },
  actions: {
    reset({ state }) {

    },
    getAccountParameters({ commit, dispatch }) {
      const path = window.location.pathname.replace('/play', '/');
      const templatePathBase = '/';
      const [, identifier, , pollGroupId] = path.replace(templatePathBase, '').split('/');

      // info: identifier is the accountName or pollId
      if (identifier) {
        isNaN(+identifier) ? commit('setAccountName', identifier) : commit('setPollId', identifier);
      }
    },
    async checkActivePollWhitelist({ state, commit }) {
      try {
        const { data: user } = await axios.get(`${process.env.VUE_APP_SLS_URL}/api/poll/active/${state.accountName}`);
        return user && user.whitelistId;
      } catch (e) {
        throw new Error(e);
      }
    },
    savePollSettings({ state, getters, commit, rootGetters, dispatch }, data) {
      try {
        if (!(data || {}).type) return;
        const {
          id: pollId,
          type,
          isActive,
          poll_questions: [{
            question,
            description,
            poll_options: options
          }],
          poll_setting: settings,
          position
        } = data;
        const BRANDING_APPLY_KEYS = [
          'fontProvider',
          'questionTextColor',
          'answerBorderColor',
          'answerBackgroundColor',
          'answerTextColor',
          'hoverAnswerBackgroundColor',
          'hoverAnswerTextColor',
          'cornerStyle',
          'fontId',
          'logo',
          'brandingImage',
          'selectedBackground',
          'WEBBackgroundURI'
        ];
        const BRANDING_DEFAULTS = {
          fontId: 'Open Sans',
          fontProvider: 'google',
          questionTextColor: '#FFFFFF',
          answerBorderColor: '#FFFFFF',
          answerBackgroundColor: 'FFFFFF00',
          answerTextColor: '#FFFFFF',
          hoverAnswerBackgroundColor: '#FFFFFF00',
          hoverAnswerTextColor: '#FFFFFF',
          cornerStyle: 'round',
          logo: null,
          brandingImage: 'none',
          selectedBackground: null,
          WEBBackgroundURI: 'none'
        };
        const isDefaultOrEmpty = (key, val) => {
          if (val === undefined || val === null || val === '') return true;
          const def = BRANDING_DEFAULTS[key];
          return val === def || (key.includes('Header') && val === 'none') ||
            (key.includes('Background') && (val === 'none' || val === ''));
        };
        /** Prefer poll_setting; logo/brandingImage often live on data root, not poll_setting */
        const pollBrandingValue = (key) => {
          if (settings && Object.prototype.hasOwnProperty.call(settings, key)) {
            return settings[key];
          }
          if (Object.prototype.hasOwnProperty.call(data, key)) {
            return data[key];
          }
          return undefined;
        };
        const brandTemplateValue = (key) => {
          const cfg = state.brandingTemplateConfig;
          if (!cfg) return undefined;
          if (Object.prototype.hasOwnProperty.call(cfg, key)) {
            return cfg[key];
          }
          if (key === 'logo') {
            return cfg.logo;
          }
          if (key === 'brandingImage') {
            return cfg.brandingImage;
          }
          return undefined;
        };
        const mergedSettings = { ...settings };
        if (state.brandingTemplateConfig) {
          for (const key of BRANDING_APPLY_KEYS) {
            const pollVal = pollBrandingValue(key);
            const brandVal = brandTemplateValue(key);
            if (isDefaultOrEmpty(key, pollVal) && brandVal !== undefined && brandVal !== null) {
              mergedSettings[key] = brandVal;
            } else if (pollVal !== undefined) {
              mergedSettings[key] = pollVal;
            }
          }
        } else {
          for (const key of BRANDING_APPLY_KEYS) {
            const pollVal = pollBrandingValue(key);
            if (pollVal !== undefined) {
              mergedSettings[key] = pollVal;
            }
          }
        }
        const DATA_ROOT_BRANDING_KEYS = ['brandingName', 'brandingLink'];
        for (const key of DATA_ROOT_BRANDING_KEYS) {
          const v = pollBrandingValue(key);
          if (v !== undefined) {
            mergedSettings[key] = v;
          }
        }
        commit('setPollId', pollId);
        commit('setActive', isActive || rootGetters['pollGroup/pollGroupModeActive']);
        commit('setQuestion', question);
        commit('setDescription', description);
        commit('setPollType', type);
        commit('setPosition', position);
        if (getters.isFeedbackPoll) {
          commit('setSubmitButtonText', 'Submit');
        }
        commit('setOptions', {
          options,
          WEBCorrectOptionId: settings.WEBCorrectOptionId,
          WEBShowCorrectOption: settings.WEBShowCorrectOption,
          playLink: getters.playLink
        });
        commit('updatePollSettings', mergedSettings);

        const brandingFieldCommits = [
          ['brandingName', 'setBrandingName'],
          ['brandingImage', 'setBrandingImage'],
          ['brandingLink', 'setBrandingLink'],
          ['logo', 'setLogo']
        ];
        for (const [prop, mutation] of brandingFieldCommits) {
          if (Object.prototype.hasOwnProperty.call(mergedSettings, prop)) {
            commit(mutation, mergedSettings[prop]);
          } else {
            commit(mutation, state[prop]);
          }
        }

        commit('loadFont', {
          id: mergedSettings.fontId || 'Open Sans',
          provider: mergedSettings.fontProvider || 'google'
        });
        commit('setLoaded', {isFeedbackType: getters.isFeedbackPoll});
        const timeLimit = Number(state.WEBTimeLimit);
        const hasTimeLimit = Number.isFinite(timeLimit) && timeLimit !== -1 && timeLimit > 0;
        if (hasTimeLimit) {
          dispatch('voter/setTimeLimit', timeLimit, { root: true });
          commit('updatePollSettings', { showTimer: true });
          if (state.endedTimers[pollId] !== undefined
            && Number(state.endedTimers[pollId]) !== Number(state.revision)) {
            commit('clearEndedTimer', pollId);
          }
        } else {
          commit('updatePollSettings', { showTimer: false });
        }

        if (!rootGetters['pollGroup/pollGroupModeActive']
          && state.pollType === 'ranking'
          && state.correctOrder) {
          dispatch('pollGroup/setLeaderboardEnabled', true, { root: true });
          dispatch('pollGroup/setScoring', hasTimeLimit ? 'pointsAndTiming' : 'points', { root: true });
        }

        // info: only execute this if the poll is not a poll group
        if (!rootGetters['pollGroup/pollGroupModeActive']) {
          let authenticationMethods = {};
          if (settings.authenticationMethods) {
            authenticationMethods = settings.authenticationMethods;
          } else {
            authenticationMethods = {
              "passwordFree": settings.authenticationPasswordFree,
              "google": settings.authenticationGoogle,
              "microsoft": settings.authenticationMicrosoft,
              "email": settings.authenticationEmail,
              "facebook": settings.authenticationFacebook
            };
          }
          commit('voter/setAuthenticationMethods', authenticationMethods, { root: true });
        }


        // info: only execute this if the poll is not a poll group
        if (!rootGetters['pollGroup/pollGroupModeActive']) {
          let authenticationMethods = {};
          if (settings.authenticationMethods) {
            authenticationMethods = settings.authenticationMethods;
          } else {
            authenticationMethods = {
              "passwordFree": settings.authenticationPasswordFree,
              "google": settings.authenticationGoogle,
              "microsoft": settings.authenticationMicrosoft,
              "email": settings.authenticationEmail,
              "facebook": settings.authenticationFacebook
            };
          }
          commit('voter/setAuthenticationMethods', authenticationMethods, { root: true });
        }

      } catch (e) {
        console.log('e', e);
        Sentry.captureException(e);
      }
    },
    async loadTemplateVariables({ state, commit, dispatch }) {
      const { data } = await axios.get(`${process.env.VUE_APP_API_URL}${process.env.VUE_APP_ENVIRONMENT !== 'local' ? '/s' : ''}/play/${state.accountName || state.pollId}/data${window.location.search}`);
      const params = new URLSearchParams(window.location.search);
      const templateInfo = JSON.parse(params.get('templateInfo'));
      data.previewData = (templateInfo || {}).pollInfo;
      data.isPreview = (state.accountName || state.pollId) === 'preview';
      commit('setEJSVariables', data);
      dispatch('voter/setEJSVariables', data, { root: true });

      if (data.isPreview) {
        await dispatch('loadPollSettings');
      }
    },
    async toggleActive({ state, commit }) {
      if (!state.permissions.canStartStopPolls) return;

      if (state.pollGroupId && state.templateLinks.togglePollGroup) {
        const headers = utils.embedCode()
          ? {}
          : { Authorization: `Bearer ${utils.token()}` };
        await axios.post(
          `${state.templateLinks.togglePollGroup}?id=${state.pollId}${utils.embedCode() ? `&eId=${utils.embedCode()}` : ''}`,
          { pollGroupId: state.pollGroupId, attach: !state.isActive },
          { headers }
        );
        commit('setActive', !state.isActive);
        return;
      }

      utils.embedCode() ?
      await axios.post(`${state.isActive ? state.templateLinks.stopPoll : state.templateLinks.startPoll}?id=${state.pollId}&eId=${utils.embedCode()}`, {}) :
      await axios.post(`${state.isActive ? state.templateLinks.stopPoll : state.templateLinks.startPoll}?id=${state.pollId}`, {}, {
        headers: {
          Authorization: `Bearer ${utils.token()}`
        }
      });
    },
    async getNextPollId({ state }) {
      const {
        data: {
          nextPollId
        }
      } = utils.embedCode() ?
        await axios.get(`${state.templateLinks.nextPoll}?id=${state.pollId}&eId=${utils.embedCode()}`) :
        await axios.get(`${state.templateLinks.nextPoll}?id=${state.pollId}`, {
          headers: {
            Authorization: `Bearer ${utils.token()}`
          }
        });
      return nextPollId;
    },
    async getPreviousPollId({ state }) {
      const {
        data: {
          prevPollId
        }
      } = utils.embedCode() ?
        await axios.get(`${state.templateLinks.previousPoll}?id=${state.pollId}&eId=${utils.embedCode()}`) :
        await axios.get(`${state.templateLinks.previousPoll}?id=${state.pollId}`, {
          headers: {
            Authorization: `Bearer ${utils.token()}`
          }
        });
      return prevPollId;
    },
    async loadPollSettings({ state, commit, dispatch, rootGetters, rootState }) {
      try {
        if ((state.previewData || {}).poll_setting) {
          dispatch('savePollSettings', {
            type: state.previewData.type,
            poll_setting: {
              WEBTemplateName: 'nextGen',
              WEBBackgroundURI: state.previewData.poll_setting.WEBBackgroundURI,
              WEBHeaderImageURI: state.previewData.poll_setting.selectedHeaderImage,
              WEBHeaderVideoURL: state.previewData.poll_setting.selectedHeaderVideo || null,
              WEBHeaderMediaType: state.previewData.poll_setting.headerMediaType || 'image',
              fontId: state.previewData.poll_setting.fontId,
              WEBIsHorizontal: state.previewData.poll_setting.WEBIsHorizontal,
              WEBMultiSelect: state.previewData.poll_setting.WEBMultiSelect,
              questionTextColor: state.previewData.poll_setting.questionTextColor,
              answerBorderColor: state.previewData.poll_setting.answerBorderColor,
              answerBackgroundColor: state.previewData.poll_setting.answerBackgroundColor,
              answerTextColor: state.previewData.poll_setting.answerTextColor,
              hoverAnswerBackgroundColor: state.previewData.poll_setting.hoverAnswerBackgroundColor,
              hoverAnswerTextColor: state.previewData.poll_setting.hoverAnswerTextColor,
              cornerStyle: state.previewData.poll_setting.cornerStyle,
              randomize: state.previewData.poll_setting.randomize != null
                ? state.previewData.poll_setting.randomize
                : (state.previewData.randomize != null ? state.previewData.randomize : true),
              correctOrder: state.previewData.poll_setting.correctOrder || false,
              restrictedValidationEnabled: state.previewData.poll_setting.restrictedValidationEnabled || false,
              restrictedValidationCount: state.previewData.poll_setting.restrictedValidationCount
            },
            poll_questions: [{
              question: state.previewData.poll_questions[0].question,
              description: state.previewData.poll_questions[0].description,
              poll_options: state.previewData.poll_questions[0].poll_options
            }]
          });
          dispatch('pollGroup/setBrandingName', state.previewData.brandingName, { root: true });
          dispatch('pollGroup/setBrandingImage', state.previewData.brandingImage, { root: true });
          dispatch('pollGroup/setLogo', state.previewData.logo, { root: true });
          dispatch('pollGroup/setLeaderboardEnabled', state.previewData.leaderboardEnabled, { root: true });
          dispatch('pollGroup/setScoring', state.previewData.scoring, { root: true });
          commit('setIsFreeAccount', true);

          //Is on preview, don´t show opt-in
          return [false, ''];
        } else {
          // Check if user is authenticated and has voterId before loading poll settings
          if (rootState.voter && rootState.voter.isAuthenticated && !rootState.voter.voterId) {
            console.log('User is authenticated but voterId is not set, checking for valid session...');
            try {
              await dispatch('voter/checkForValidSession', state.accountName, { root: true });
            } catch (e) {
              console.warn('Failed to check for valid session:', e);
            }
          }

          let pollSettingsUrl = `${state.pollSettingsLink}`
          pollSettingsUrl = pollSettingsUrl.includes('?') ? `${pollSettingsUrl}&id=${state.pollId}` : `${pollSettingsUrl}?id=${state.pollId}`;

          let response;
          if (rootGetters['pollGroup/pollGroupModeActive']) {
            response = await axios.get(`${process.env.VUE_APP_SLS_URL}/api/poll/${state.pollId}/settings`, {
              params: {
                timestamp: new Date().getTime(),
                ...((rootState.voter || {}).voterId ? { voterId: rootState.voter.voterId } : {})
              }
            }).catch((err) => {
              console.log('err', err);
            });
          } else if (utils.embedCode()) {
            response = await axios.get(`${pollSettingsUrl}&eId=${utils.embedCode()}`, {
              params: {
                timestamp: new Date().getTime(),
                ...((rootState.voter || {}).voterId ? { voterId: rootState.voter.voterId } : {})
              }
            }).catch((err) => {
              console.log('err', err);
            });
          } else {
            const headers = {};
            const token = state.viewType === 'presentation' ? utils.token() : null;
            if (state.viewType === 'presentation') {
              commit('setQRCode', null);
            }
            headers.Authorization = `Bearer ${token || 'null'}`;
            response = await axios.get(pollSettingsUrl, {
              params: {
                timestamp: new Date().getTime(),
                ...((rootState.voter || {}).voterId ? { voterId: rootState.voter.voterId } : {})
              },
              headers
            }).catch((err) => {
              console.log('err', err);
            });
          }

          const {
            pollInfo,
            isFreeAccount,
            voteId,
            voteExists,
            brandingName,
            brandingImage,
            brandingLink,
            logo,
          } = response.data || { pollInfo: {} };

          if (!rootGetters['pollGroup/pollGroupModeActive'] &&
            (!pollInfo || (!pollInfo.isActive && state.viewType === 'dynamic' && +pollInfo.id !== +state.lastWebPollId))
          ) {
            console.log('setActive', false);
            commit('setActive', false);
            return [false, ''];
          }
          // @todo find a better way for all the group styles
          if (state.group === 'veev') {
            pollInfo.poll_setting.answerBackgroundColor = '#a28452';
            pollInfo.poll_setting.answerBorderColor = '#a28452';
            pollInfo.poll_setting.hoverAnswerBackgroundColor = '#a28452';
            pollInfo.poll_setting.hoverAnswerTextColor = '#FFFFFF';
          } else if (state.group === 'bbl') {
            pollInfo.poll_setting.answerBackgroundColor = '#ffffff4d';
            pollInfo.poll_setting.answerBorderColor = '#ffffff4d';
            pollInfo.poll_setting.hoverAnswerBackgroundColor = '#ffffff4d';
            pollInfo.poll_setting.hoverAnswerTextColor = '#FFFFFF';
          }
          dispatch('savePollSettings', {
            ...pollInfo,
            brandingName,
            brandingImage,
            brandingLink,
            logo
          });
          commit('setIsFreeAccount', isFreeAccount);
          dispatch('voter/setVoteId', voteId, { root: true });
          if (voteExists) {
            commit('setVoteExists', voteExists);
            state.voteLimitReached = true;
          }
          await dispatch('checkVoteLimit');
          return [pollInfo.poll_setting.isOptInEnabled, pollInfo.poll_setting.optInText];
        }
      } catch (e) {
        console.error(e);
        if ((e.response || {}).status === 404) {
          commit('setPollId', null);
          commit('setNextPoll', false);
        }
        Sentry.captureException(e);
      }
    },
    async loadPollResults({commit, getters, state}, payload = {}) {
      const { forceRefresh = false } = payload;
      try {
        if (!state.pollId) return;
        const beforeTotal = state.totalVotes;
        const diagnostics = state.resultsDiagnostics || {};
        const url = getters.getPollResultsByIdLink + (forceRefresh ? `?t=${Date.now()}` : '');
        if (state.viewType === 'presentation') {
          const lastReceivedAgo = diagnostics.lastReceivedAt
            ? Date.now() - diagnostics.lastReceivedAt
            : null;
          console.log(
            '[PollResults] API request pollId=%s forceRefresh=%s currentTotal=%d lastReceivedAgo=%s',
            state.pollId,
            forceRefresh,
            beforeTotal,
            lastReceivedAgo != null ? `${lastReceivedAgo}ms` : 'n/a'
          );
        }
        const response = await axios.get(url);
        const data = response.data && response.data.data !== undefined ? response.data.data : response.data;
        if (!data) {
          console.warn('[PollResults] API empty pollId=%s', state.pollId);
          return;
        }

        if (state.viewType === 'presentation') {
          commit('setResultsBaselineLoaded', true);
        }
        const { percentages, counts, total } = data;
        const countsSum = Object.values(counts || {}).reduce((sum, n) => sum + (+n || 0), 0);
        if (state.viewType === 'presentation' && counts && Object.keys(counts || {}).length > 0 && countsSum !== total) {
          console.warn(
            '[PollResults] API counts mismatch pollId=%s countsSum=%d total=%d forceRefresh=%s',
            state.pollId,
            countsSum,
            total,
            forceRefresh
          );
        }
        if (state.viewType === 'presentation' && !forceRefresh && total < state.totalVotes) {
          console.warn(
            '[PollResults] SKIP stale guard pollId=%s apiTotal=%d currentTotal=%d forceRefresh=%s',
            state.pollId,
            total,
            state.totalVotes,
            forceRefresh
          );
          return;
        }
        commit('updateOptionsResult', { ...percentages, counts: counts || {} });
        commit('updateTotalVotes', total);
        commit('computeDisplayPercentages');
        if (state.viewType === 'presentation') {
          console.log(
            '[PollResults] API applied pollId=%s type=%s total=%d (was %d) forceRefresh=%s countsKeys=%d',
            state.pollId,
            state.pollType,
            total,
            beforeTotal,
            forceRefresh,
            Object.keys(counts || {}).length
          );
        } else {
          console.log('[PollResults] API applied pollId=%s type=%s total=%d hasCounts=%s', state.pollId, state.pollType, total, !!(counts && Object.keys(counts || {}).length));
        }
      } catch (e) {
        const baseUrl = getters.getPollResultsByIdLink;
        console.error('[PollResults] loadPollResults error pollId=%s url=%s status=%s forceRefresh=%s', state.pollId, baseUrl, (e.response || {}).status, forceRefresh, e);
        Sentry.captureException(e);
      }
    },
    async loadTrustedDomains({ commit, state }) {
      try {
        const {
          data
        } = await axios.get(state.templateLinks.trustedDomainsURL);
        if (!data) return;
        commit('setTrustedDomains' +
          '' +
          '', data.map((d) => d.url));
      } catch (e) {
        Sentry.captureException(e);
      }
    },
    async loadWordCloudResults({ state, commit, rootState }, accountName) {
      try {
        const resolvedAccountName = await resolveFeedbackAccountName({
          accountName,
          state,
          rootState
        });
        if (resolvedAccountName) {
          commit('setAccountName', resolvedAccountName);
        }
        resolvedAccountName && commit('setWordCloudListURL', resolvedAccountName);
        if (!state.wordCloudListURL) {
          console.warn('loadWordCloudResults skipped: missing accountName for pollId=%s', state.pollId);
          return;
        }
        const {
          data: body
        } = await axios.get(state.wordCloudListURL, {
          params: {
            state: 'all',
            refDateTime: 0,
            checkModeration: true
          }
        });
        commit('setWordCloudData', { data: body, init: true });
      } catch (e) {
        Sentry.captureException(e);
      }
    },
    async loadQaResults({ state, commit, rootState }, accountName) {
      try {
        const resolvedAccountName = await resolveFeedbackAccountName({
          accountName,
          state,
          rootState
        });
        if (resolvedAccountName) {
          commit('setAccountName', resolvedAccountName);
        }
        resolvedAccountName && commit('setQaListURL', resolvedAccountName);
        if (!state.qaListURL) {
          console.warn('loadQaResults skipped: missing accountName for pollId=%s', state.pollId);
          return;
        }
        const {
          data: body
        } = await axios.get(state.qaListURL, {
          params: {
            state: 'all',
            refDateTime: 0,
            checkModeration: true
          }
        });
        commit('setQaData', {
          data: body,
          init: true
        });
      } catch (e) {
        Sentry.captureException(e);
      }
    },
    async loadPollFeatures({state, commit}) {
      try {
        const { data } = await axios.get(`${state.templateLinks.pollBase}${state.pollId}/features`);
        console.log('loadPollFeatures - raw response:', data);
        commit('setFeatures', data);
      } catch (e) {
        console.error('loadPollFeatures error:', e);
        Sentry.captureException(e);
      }
    },
    toggleSetting({commit}, key, override = null) {
      commit('toggleSetting', key, override);
    },
    timeExpired({commit}) {
      commit('disableVoting');
    },
    async checkVoteLimit({dispatch, getters, state, commit}) {
      const voterId = new UserToken().getByPollIdIfExists(state.pollId);

      if (voterId) {
        const { data: { canVote } } = await axios.post(`${process.env.VUE_APP_SLS_URL}/api/vote-allowed`, {
          accountName: state.accountName,
          pollId: state.pollId,
          voterId
        });
        state.voteLimitReached = !canVote;
      }else{
        state.voteLimitReached = false;
      }

      console.log('state.generalLimit', state.generalLimit, voterId);
    },
    async vote({dispatch, getters, state, commit}, {recaptchaToken, registerVote}) {
      console.log('vote!');
      const options = getters.selectedOptions;
      const selectedCorrect = options.some(o => o.correct);
      commit('setLastAnswerCorrect', selectedCorrect);
      dispatch('completeVoting');
      !getters.showMultiVote && options.length === 1 && commit('toggleSelection', options[0].id);

      try {
        for (const {id: optionId} of options) {
          const data = {
            id: optionId,
            pollId: state.pollId,
            accountName: state.accountName,
            count: 1,
            userCookie: new UserToken().getByPollId(state.pollId, state.revision),
            recaptchaToken
          };
          // @todo: Future, combine these two hits
          await axios.post(state.templateLinks.submitVote, data, {
            headers: {
              'Content-Type': 'application/json',
            }
          });
          await registerVote(data);
        }
      } catch (e) {
        console.log('e', e);
        Sentry.captureException(e);
      }
    },
    async submitFeedback({dispatch, state, rootState, commit}, recaptchaToken) {
      // dispatch('completeVoting');
      const authorName = rootState.voter && rootState.voter.name ? rootState.voter.name : '';
      const authorEmail = rootState.voter && rootState.voter.email ? rootState.voter.email : '';

      await axios.post(state.templateLinks.submitFeedback, {
        pollId: state.pollId,
        message: state.feedback,
        voterId: new UserToken().getByPollId(state.pollId, state.revision),
        recaptchaToken,
        authorName,
        authorEmail
      });
      const feedbackAnswer = normalizeFeedbackAnswer(state.feedback);
      const correctAnswer = normalizeFeedbackAnswer(state.WEBCorrectAnswerText);
      commit('setLastAnswerCorrect',
        state.pollType === 'qa' && !!correctAnswer && feedbackAnswer === correctAnswer
      );
      dispatch('completeVoting');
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
    setFeedback({ commit, state, dispatch, getters }, data) {
      if (!getters.isFeedbackPoll) return;
      const feedback = ((data || {}).payload || {}).set || [];
      feedback.forEach((item) => {
        switch(item.action) {
          case 'featureChange':
          case 'reset':
            dispatch('loadPollFeatures');
            if (state.pollType === 'qa') {
              dispatch('loadQaResults');
            } else if (state.pollType === 'wordCloud') {
              dispatch('loadWordCloudResults');
            }
            break;
          case 'move':
            if (item.newState === 'removed' || item.newState === 'archived') {
              commit('removeFeedback', item);
            } else if (item.newState === 'starred' &&
              (item.oldState  === 'archived' || (item.oldState  === 'unread' && state.features.feedbackModerationEnabled))) {
              if (state.pollType === 'qa') {
                commit('setQaData', { data: [item.feedback], init: false });
              } else if (state.pollType === 'wordCloud') {
                commit('setWordCloudData', { data: [item.feedback], init: false });
              }
            }
            break;
          default:
            if (state.features.feedbackModerationEnabled) return;
            if (state.pollType === 'qa') {
              commit('setQaData', { data: feedback, init: false });
            } else if (state.pollType === 'wordCloud') {
              commit('setWordCloudData', { data: feedback, init: false });
            }
        }
      });
    },
    setResults({ commit, state, dispatch }, data) {
      try {
        const payload = (data && data.payload) || {};
        const { delta, set } = payload;
        if (set == null) {
          if (data && (data.action || data.payload)) {
            console.warn('[PollResults] WS setResults ignored: set is null/undefined pollId=%s payloadKeys=%s', state.pollId, Object.keys(payload || {}).join(','));
          }
          return;
        }
        if (delta) {
          if (!state.resultsBaselineLoaded && state.viewType === 'presentation') {
            if (state.resultsDiagnostics.messagesReceived === 0) {
              console.warn('[PollResults] WS delta ignored (no baseline): pollId=%s', state.pollId);
            }
            return;
          }
          state.resultsDiagnostics.messagesReceived += 1;
          state.resultsDiagnostics.lastReceivedAt = Date.now();
          dispatch('applyResultsDelta', set);
        } else {
          if (state.pendingResultsFlushTimer) {
            clearTimeout(state.pendingResultsFlushTimer);
            state.pendingResultsFlushTimer = null;
          }
          state.pendingResultsDeltas = [];
          state.resultsDiagnostics = {
            messagesReceived: 1,
            batchesApplied: 0,
            totalVotesApplied: 0,
            lastReceivedAt: Date.now()
          };
          const results = {};
          const {
            percentages,
            counts = {},
            total
          } = set;
          if (state.viewType === 'presentation' && total < state.totalVotes) {
            console.warn(
              '[PollResults] SKIP WS stale guard pollId=%s wsTotal=%d currentTotal=%d',
              state.pollId,
              total,
              state.totalVotes
            );
            return;
          }
          const countsSum = Object.values(counts || {}).reduce((sum, n) => sum + (+n || 0), 0);
          if (state.viewType === 'presentation' && Object.keys(counts).length > 0 && countsSum !== total) {
            console.warn(
              '[PollResults] WS snapshot counts mismatch pollId=%s countsSum=%d total=%d',
              state.pollId,
              countsSum,
              total
            );
          }
          for (const optionId in percentages) {
            results[+optionId.replace('id', '')] = percentages[optionId];
          }
          commit('updateOptionsResult', { ...results, counts });
          commit('updateTotalVotes', total);
          commit('computeDisplayPercentages');
          if (state.viewType === 'presentation') {
            console.log(
              '[PollResults] WS snapshot applied pollId=%s total=%d countsKeys=%d percentagesKeys=%d',
              state.pollId,
              total,
              Object.keys(counts || {}).length,
              Object.keys(percentages || {}).length
            );
          }
        }
      } catch (e) {
        console.error('[PollResults] setResults error pollId=%s', state.pollId, e);
        Sentry.captureException(e);
      }
    },
    applyResultsDelta({ commit, state }, set) {
      state.pendingResultsDeltas.push({ ...set });
      if (state.pendingResultsFlushTimer) return;
      const BATCH_MS = 100;
      state.pendingResultsFlushTimer = setTimeout(() => {
        state.pendingResultsFlushTimer = null;
        const deltas = state.pendingResultsDeltas.splice(0, state.pendingResultsDeltas.length);
        if (deltas.length === 0) return;
        const merged = deltas.reduce((acc, d) => {
          for (const k in d) {
            acc[k] = (acc[k] || 0) + d[k];
          }
          return acc;
        }, {});
        const votesInBatch = Object.values(merged).reduce((s, v) => s + v, 0);
        state.resultsDiagnostics.batchesApplied += 1;
        state.resultsDiagnostics.totalVotesApplied += votesInBatch;
        if (state.viewType === 'presentation' && (votesInBatch <= 0 || Number.isNaN(votesInBatch))) {
          console.warn('[PollResults] applyResultsDelta invalid merged pollId=%s merged=%s', state.pollId, JSON.stringify(merged));
        }
        commit('updateOptionsResultFromVotes', merged);
        commit('computeDisplayPercentages');
      }, BATCH_MS);
    },
    logResultsDiagnostics({ state }) {
      if (state.viewType !== 'presentation' || !state.pollId) return;
      const d = state.resultsDiagnostics;
      if (d.messagesReceived === 0 && d.batchesApplied === 0) return;
      const lag = d.lastReceivedAt ? Date.now() - d.lastReceivedAt : null;
      const stale = lag != null && lag > 5000;
      console.log('[PollResults] WS pollId=%s received=%d batches=%d votesApplied=%d totalVotes=%d lastReceivedAgo=%s%s',
        state.pollId,
        d.messagesReceived,
        d.batchesApplied,
        d.totalVotesApplied,
        state.totalVotes,
        lag != null ? `${lag}ms` : 'n/a',
        stale ? ' STALE' : ''
      );
    },
    updatePollSettings({ dispatch, commit, state }, data) {
      try {
        console.log('Poll settings updated:', data);
        const {
          payload: {
            delta,
            set
          }
        } = data;

        if (delta) {
          commit('setWebVotingEnabled', set);
        } else {
          if (state.viewType === 'presentation') {
            console.log('Presentation view - updating poll settings:', set);
            if (state.pollGroupId) {
              dispatch('savePollSettings', set);
              dispatch('loadPollResults');
              dispatch('loadPollGroupQuestions');
            } else {
              commit('setActive', set.id === state.pollId);
              dispatch('savePollSettings', set);
              dispatch('loadPollResults');
            }
          } else {
            console.log('Dynamic view - updating poll settings:', set);
            dispatch('savePollSettings', set);
            dispatch('loadPollResults');
            dispatch('checkVoteLimit');
          }
        }
      } catch (e) {
        Sentry.captureException(e);
      }
    },
    setNewActivePoll({ state, dispatch, commit }, data) {
      if (
        (data.payload || {}).removedPollId
        && (data.payload || {}).removedPollId !== state.pollId
      ) return;

      if (state.pollId === (data.payload || {}).removedPollId) {
        commit('setPollId', null);
        commit('setNextPoll', false);
        commit('setActive', false);
        return;
      }

      if (state.viewType === 'presentation' && state.pollGroupId && state.pollId) {
        dispatch('loadPollGroupQuestions');
        return;
      }

      if (!data.payload || !data.payload.id) {
        commit('setActive', false);
      } else {
        if (state.viewType === 'presentation') {
          commit('setActive', data.payload.id === state.pollId);
        } else {
          dispatch('savePollSettings', data.payload);
          dispatch('loadPollResults');
          dispatch('checkVoteLimit');
        }
      }
    },
    resetVoting({commit, getters}) {
      commit('setLoaded', {isFeedbackType: getters.isFeedbackPoll});
    },
    getGroup({ commit }) {
      const params = new URLSearchParams(window.location.search);
      const group = params.get('group') || '';
      commit('setGroup', group);
    },
    resetStateData({ state }, payload = {}) {
      const { keepPollGroupId = false } = payload;
      const prevPollGroupId = state.pollGroupId;
      Object.assign(state, JSON.parse(JSON.stringify(initialStateCopy)));
      if (keepPollGroupId && prevPollGroupId != null) {
        state.pollGroupId = prevPollGroupId;
      }
    },
    async loadPollGroupQuestions({ state, commit }) {
      try {
        commit('setPollGroupQuestions', []);
        commit('setCurrentQuestionIndex', 0);
        if (!state.pollId) return;
        const url = `${state.templateLinks.groupQuestions}?id=${state.pollId}`;
        const { data } = utils.embedCode()
          ? await axios.get(`${url}&eId=${utils.embedCode()}`)
          : await axios.get(url, {
              headers: { Authorization: `Bearer ${utils.token()}` }
            });
        if (data && data.questions && data.questions.length > 1) {
          commit('setPollGroupId', data.pollGroupId);
          commit('setPollGroupQuestions', data.questions);
          const idx = data.questions.findIndex(q => q.id === state.pollId);
          commit('setCurrentQuestionIndex', idx !== -1 ? idx : 0);
          if (state.viewType === 'presentation' && typeof data.isAttached === 'boolean') {
            commit('setActive', data.isAttached);
          }
        } else {
          commit('setPollGroupId', null);
        }
      } catch (e) {
        if ((e.response || {}).status === 404) return;
        console.warn('[PollGroup] Failed to load group questions:', e);
      }
    },
    async checkNextPoll({ commit, dispatch }) {
      try {
        const pollId = await dispatch('getNextPollId');
        pollId ? commit('setNextPoll', true) : commit('setNextPoll', false);
      } catch (e) {
        commit('setNextPoll', false);
      }
    },
    async initPoll({ state, commit, dispatch }, pollId) {
      try {
        dispatch('voter/clearLastVoteResult', {}, { root: true });
        pollId && commit('setPollId', pollId);
        dispatch('getGroup');
        dispatch('loadFont', {
          id: state.fontId,
          provider: state.fontProvider
        });
        await dispatch('loadPollSettings');
        await dispatch('checkVoteLimit');
        dispatch('voter/loadHashSettings', {}, { root: true });
        await dispatch('loadPollResults');
        state.viewType === 'nextPoll' && dispatch('voter/setStartTime', Date.now(), { root: true });
      } catch (e) {
        Vue.prototype.$notify({
          group: 'general',
          title: 'Setup failed',
          type: 'error',
          text: e.message.replace(`${e.name}:`, ''),
          duration: 5000
        });
      }
    },
    setComponentsLoaded({ state, commit, dispatch }, loaded) {
      commit('setComponentsLoaded', loaded);
      if (loaded && state.pollType === 'ranking') {
        commit('voter/setRankingVoteStartedAt', Date.now(), { root: true });
      }
      if (state.showTimer && !state.voteLimitReached) {
        dispatch('voter/setStartTimeStamp', {}, { root: true });
      }
    }
  }
};
