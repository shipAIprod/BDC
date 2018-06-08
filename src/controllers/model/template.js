const hashCode = function(text) {
  var hash = 0, i, chr;
  if (text.length === 0) return hash;
  for (i = 0; i < text.length; i++) {
    chr   = text.charCodeAt(i);
    hash  = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return hash;
};

const getGeneralTemplateModel = function() {
  return {
    templateName: '',
    basePath: process.env.API_ROOT,
    environment: process.env.NODE_ENV,
    wsOrigin: process.env.NODE_ENV === 'local' ? process.env.API_ROOT : process.env.SERVER_ORIGIN + '/',
    wsPath: process.env.NODE_ENV === 'local' ? '' : process.env.API_ROOT + 'socket.io',
    pollInfo: JSON.stringify(null),
    staticContentLink: process.env.STATIC_BASE_PATH,
    assetsLink: process.env.UPLOADS_BASE_PATH,
    activePollLink: '',
    rankingsLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/leaderboard/`,
    voterInfoLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/`,
    userVoteLink: '',
    voteLink: '',
    accountName: '',
    templateLinks: JSON.stringify({
        staticContent: process.env.STATIC_BASE_PATH,
        pollData: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/data`,
        feedback: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/feedback/open`,
        submitFeedback: `${process.env.AWS_API_GW_CTRL_API_URL}/api/logWebFeedback`,
    }),
    viewType: '',
    initPollId: null,
    demoMode: false,
    templateTitle: '',
    OATemplatePage: '',
    templateCheckLink: '',
    activePollCheckLink: '',
    captchaEnabled: false,
    dynamicLink: '',
    embedClass: '',
    userVoteLinkGenerator: '',
    versionSuffix: "?v=" + hashCode(process.env.RELEASE_DATE),
  };
};

export default {
  get: getGeneralTemplateModel
};