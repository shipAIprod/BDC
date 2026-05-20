import Template from '../../models/template';
import BallotError from '../errors/BallotError';
import { hashCode } from '../utils';

const basePath = process.env.API_ROOT;

export const getAll = async () => {
  try {
    return await Template.findAll({
      where: {
        hidden: false
      },
      raw: true
    });
  } catch (err) {
    throw new BallotError({
      id: 'GET_ALL_TEMPLATES',
      message: err,
      statusCode: 500
    });
  }
};

/** Shared system templates for new users (excludes per-user branded templates). */
export const getAllForUserAssignment = async () => {
  try {
    return await Template.findAll({
      where: {
        hidden: false,
        isBranded: false,
      },
      raw: true,
    });
  } catch (err) {
    throw new BallotError({
      id: 'GET_ASSIGNABLE_TEMPLATES',
      message: err,
      statusCode: 500,
    });
  }
};

export const getGeneralTemplateModel = () => ({
  templateName: '',
  basePath: process.env.API_ROOT,
  environment: process.env.NODE_ENV,
  serverOrigin: process.env.SERVER_ORIGIN,
  wsOrigin:
    process.env.NODE_ENV === 'local'
      ? process.env.API_ROOT
      : process.env.SERVER_ORIGIN + '/',
  wsPath:
    process.env.NODE_ENV === 'local' ? '' : process.env.API_ROOT + 'socket.io',
  pollInfo: JSON.stringify(null),
  staticContentLink: process.env.STATIC_BASE_PATH,
  assetsLink: process.env.UPLOADS_BASE_PATH,
  activePollLink: '',
  voteLink: '',
  feedbackLink: '',
  accountName: '',
  eventCode: '',
  cdnOrigin: process.env.CDN_ORIGIN,
  templateLinks: JSON.stringify({
    staticContent: process.env.STATIC_BASE_PATH,
    pollData: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/data`,
    feedback: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/feedback/open`,
    submitFeedback: `${process.env.AWS_API_GW_CTRL_API_URL}/api/logWebFeedback`,
    submitAudienceQuestion: `${process.env.AWS_API_GW_CTRL_API_URL}/api/logAudienceQuestion`,
    votedFeedbackList: `${process.env.AWS_API_GW_CTRL_API_URL}/api/feedbacks/voted/`,
    voterFeedbackURL: `${process.env.AWS_API_GW_CTRL_API_URL}/api/feedback/`,
    voteForFeedback: `${process.env.AWS_API_GW_CTRL_API_URL}/api/feedback/vote`,
    submitVote: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`,
    pollResults: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/vote/percentages`,
    playBase: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/`,
    nextPoll: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}presentation/poll/next`,
    previousPoll: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}presentation/poll/prev`,
    getActivePoll: `${process.env.AWS_API_GW_CTRL_API_URL}/api/poll/active/`,
    pollBase: `${process.env.AWS_API_GW_CTRL_API_URL}/api/poll/`,
    trustedDomainsURL: `${process.env.AWS_API_GW_CTRL_API_URL}/api/domains/trusted`
  }),
  gamificationLinks: {},
  viewType: '',
  ctaString: '',
  initPollId: null,
  demoMode: false,
  templateTitle: '',
  OATemplatePage: '',
  templateCheckLink: '',
  activePollCheckLink: '',
  captchaEnabled: false,
  dynamicLink: '',
  embedClass: '',
  headerClass: '',
  userVoteLinkGenerator: '',
  versionSuffix: '?v=' + hashCode(process.env.RELEASE_DATE),
  audienceQaEnabled: false,
  audienceQaLink: false,
  activeLinkParams: '',
  pollSettingsLink: '',
  previewData: null,
  lastWebPollId: null,
  isFreeAccount: false,
  webSocketURL: `${process.env.WSS_URL}`
});

export const getGamificationLinks = (accountName) => ({
  rankings: `${process.env.AWS_API_GW_CTRL_API_URL}/api/leaderboard/${accountName}`,
  voterInfo: `${process.env.AWS_API_GW_CTRL_API_URL}/api/voter`,
  gameSettings: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/${accountName}/game/settings`,
  userVote: `${process.env.AWS_API_GW_CTRL_API_URL}/api/voter/vote/`,
  play: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}`,
  userVoteLinkGenerator: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/user/vote/link/`,
  login: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}/login`,
  resetPassword: `${process.env.AWS_API_GW_CTRL_API_URL}/api/password/reset`,
  forgotPasswordTemplate: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}/forgot-password`,
  forgotPassword: `${process.env.AWS_API_GW_CTRL_API_URL}/api/password/forgot`,
  socialSignIn: `${process.env.AUTH_API_URL}/authentication/signin/`,
  refreshToken: `${process.env.AUTH_API_URL}/authentication/refresh/`,
  voterSignUp: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/signup`,
  voterSignIn: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/signin`,
  voteLog: `${process.env.AWS_API_GW_CTRL_API_URL}/api/voter/log`,
  summaryInfo: `${process.env.AWS_API_GW_CTRL_API_URL}/api/voter/votessummary`,
  pollBase: `${process.env.AWS_API_GW_CTRL_API_URL}/api/poll/`
});

export const getPPTTemplateModel = () => ({
  serverOrigin: process.env.SERVER_ORIGIN,
  auth: `${basePath}api/v1/auth/`,
  authBase: `${
    process.env.NODE_ENV === 'local' ? basePath : process.env.SERVER_ORIGIN
  }`,
  authFacebookInit: `${process.env.SERVER_ORIGIN}${basePath}api/v1/auth/facebook/init`,
  authGoogleInit: `${process.env.SERVER_ORIGIN}${basePath}api/v1/auth/google/init`,
  authMicrosoftInit: `${process.env.SERVER_ORIGIN}${basePath}api/v1/auth/microsoft/init`,
  socialToken: `${basePath}api/v1/auth/social/token`,
  forgotPassword: `${basePath}api/v1/password/forgot`,
  authCheck: `${basePath}api/v1/users/me`,
  log: process.env.NODE_ENV !== 'prod' ? `${basePath}api/v1/open/log` : '',
  signup: `${basePath}api/v1/registration/signup`,
  pollList: '/poll/list',
  homePage: `${process.env.SERVER_ORIGIN}/`,
  pollListData: `${basePath}api/v1/poll/list`,
  engagementListData: `${basePath}api/v1/engagement/list`,
  numPolls: `${basePath}api/v1/poll/total`,
  pageSettings: `${basePath}presentation/poll/page/settings`,
  authorizationPage: `${basePath}api/v1/ppt/authorization`,
  mainPage: `${basePath}api/v1/ppt/main`,
  upload: `${basePath}api/v1/asset/image/logo`,
  assignAsset: `${basePath}presentation/asset/`,
  userLogo: `${basePath}presentation/user/logo`,
  resetPoll: `${basePath}api/v1/poll/reset`,
  presentation: `${basePath}presentation/poll`,
  presentationLink: `${basePath}presentation/poll/link`,
  wordcloundIcon: `${basePath}static/img/icon-polltype-wordcloud.png`,
  qaIcon: `${basePath}static/img/icon-polltype-qa.png`,
  pollIcon: `${basePath}static/img/icon-polltype-poll.png`,
  assetsLink: process.env.UPLOADS_BASE_PATH
});

export default {
  get: getGeneralTemplateModel,
  getPPT: getPPTTemplateModel,
  getGamificationLinks
};
