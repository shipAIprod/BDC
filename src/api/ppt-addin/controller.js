const basePath = process.env.API_ROOT;

const urls = {
  facebook: `${basePath}api/v1/auth/facebook`, // TODO: remove
  google: `${basePath}api/v1/auth/google`, // TODO: remove
  auth: `${basePath}api/v1/auth/`,
  authBase: `${process.env.NODE_ENV === 'local' ? basePath : process.env.SERVER_ORIGIN}`,
  authFacebook: `${process.env.NODE_ENV === 'local' ? '' : basePath.substring(1)}api/v1/auth/facebook`,
  authFacebookCb: `${process.env.SERVER_ORIGIN}${basePath}api/v1/auth/facebook/callback`,
  authGoogle: `${process.env.NODE_ENV === 'local' ? '' : basePath.substring(1)}api/v1/auth/google`,
  authGoogleCb: `${process.env.SERVER_ORIGIN}${basePath}api/v1/auth/google/callback`,
  forgotPassword: `${basePath}api/v1/password/forgot`,
  authCheck: `${basePath}api/v1/users/me`,
  log: `${basePath}api/v1/open/log`,
  signup: `${basePath}api/v1/registration/signup`,
  pollsList: `${basePath}api/v1/poll/list`,
  numPolls: `${basePath}api/v1/poll/total`,
  pageSettings: `${basePath}presentation/poll/page/settings`,
  authorizationPage: `${basePath}api/v1/ppt/authorization`,
  mainPage: `${basePath}api/v1/ppt/main`,
  upload: `${basePath}api/v1/asset/image/logo`,
  userLogo: `${basePath}presentation/user/logo`,
  resetPoll: `${basePath}api/v1/poll/reset`,
  presentation: `${basePath}presentation/poll`,
  wordcloundIcon: `${basePath}static/img/icon-polltype-wordcloud.png`,
  qaIcon: `${basePath}static/img/icon-polltype-qa.png`,
  pollIcon: `${basePath}static/img/icon-polltype-poll.png`,
  assetsLink: process.env.UPLOADS_BASE_PATH,
};

const authorization = (req, res) => {
  res.render('ppt-addin/pages/authorization', {
    basePath,
    urls: JSON.stringify(urls),
  });
};

const main = (req, res) => {
  res.render('ppt-addin/pages/main', {
    basePath,
    urls: JSON.stringify(urls),
  });
};

module.exports = {
  authorization,
  main,
};
