function getGeneralTemplateModel() {
  return {
    templateName: '',
    basePath: process.env.API_ROOT,
    apiRoot: process.env.CDN_ORIGIN + process.env.API_ROOT,
    pollInfo: JSON.stringify(null),
    staticContentLink: process.env.STATIC_BASE_PATH,
    assetsLink: process.env.UPLOADS_BASE_PATH,
    activePollLink: '',
    rankingsLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/leaderboard/`,
    voterInfoLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/`,
    userVoteLink: '',
    voteLink: '',
    accountName: '',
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