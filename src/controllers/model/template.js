function getGeneralTemplateModel() {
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
    templateTitle: '',
    OATemplatePage: '',
    templateCheckLink: '',
    activePollCheckLink: '',
    captchaEnabled: false,
    dynamicLink: '',
    embedClass: '',
    userVoteLinkGenerator: ''
  };
}

export default {
  get: getGeneralTemplateModel
};