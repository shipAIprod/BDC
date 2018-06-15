const basePath = `${process.env.SERVER_ORIGIN}/`;

const urls = {
  facebook: `${basePath}api/v1/auth/facebook`,
  auth: `${basePath}api/v1/auth/`,
  pollsPage: `${basePath}api/v1/ppt/polls`,
  pollsList: `${basePath}api/v1/poll/list`,
  pageSettings: `${basePath}presentation/poll/page/settings`,
  authorizationPage: `${basePath}api/v1/ppt/authorization`,
  upload: `${basePath}api/v1/poll/uploadToServer`,
  resetPoll: `${basePath}api/v1/poll/reset`,
  presentation: `${basePath}presentation/poll`,
  pollConfig: `${basePath}api/v1/ppt/poll-config`,
  qaConfig: `${basePath}api/v1/ppt/qa-config`,
  generalConfig: `${basePath}api/v1/ppt/general-config`,
  wordcloundIcon: `${basePath}static/img/icon-polltype-wordcloud.png`,
  qaIcon: `${basePath}static/img/icon-polltype-qa.png`,
  pollIcon: `${basePath}static/img/icon-polltype-poll.png`,
};

const authorization = (req, res) => {
  res.render('ppt-addin/pages/authorization', {
    basePath,
    urls: JSON.stringify(urls),
  });
};

const generalConfig = (req, res) => {
  const { userId } = req.query;
  res.render('ppt-addin/pages/general-config', {
    basePath,
    userId,
    urls: JSON.stringify(urls),
  });
};

const qaConfig = (req, res) => {
  const { pollId } = req.query;
  res.render('ppt-addin/pages/qa-config', {
    basePath,
    pollId,
    urls: JSON.stringify(urls),
  });
};

const pollConfig = (req, res) => {
  const { pollId } = req.query;
  res.render('ppt-addin/pages/poll-config', {
    basePath,
    pollId,
    urls: JSON.stringify(urls),
  });
};

const polls = (req, res) => {
  res.render('ppt-addin/pages/polls', {
    basePath,
    urls: JSON.stringify(urls),
  });
};

module.exports = {
  authorization,
  qaConfig,
  pollConfig,
  generalConfig,
  polls,
};
