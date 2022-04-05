function getGeneralFeedbackTemplateModel() {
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
    feedbackLinks: {
        get: '',

        submission: '',
    },
    accountName: '',
    eventCode: '',
    viewType: '',
    templateTitle: '',
    OATemplatePage: '',
    templateCheckLink: '',
    activePollCheckLink: '',
    captchaEnabled: false,
    dynamicLink: '',
    embedClass: '',
    headerClass: '',
    userVoteLinkGenerator: '',
    isFreeAccount: false,
    webSocketURL: `${process.env.WSS_URL}`
  };
}

export default {
  get: getGeneralFeedbackTemplateModel
};
