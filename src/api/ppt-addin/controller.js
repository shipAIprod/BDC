const basePath = `${process.env.SERVER_ORIGIN}/`;

const authorization = (req, res) => {
  res.render('ppt-addin/authorization', {
    basePath,
    urls: JSON.stringify({
      facebook: `${basePath}api/v1/auth/facebook`,
      auth: `${basePath}api/v1/auth/`,
      pollsPage: `${basePath}api/v1/ppt/polls`,
    }),
  });
};

const generalConfig = (req, res) => {
  const { userId } = req.query;
  res.render('ppt-addin/general-config', {
    basePath,
    userId,
    urls: JSON.stringify({
      pollsPage: `${basePath}api/v1/ppt/polls`,
      pollsList: `${basePath}api/v1/poll/list`,
      pageSettings: `${basePath}presentation/poll/page/settings`,
      authorizationPage: `${basePath}api/v1/ppt/authorization`,
      upload: `${basePath}api/v1/poll/uploadToServer`,
    }),
  });
};

const qaConfig = (req, res) => {
  const { pollId } = req.query;
  res.render('ppt-addin/qa-config', {
    basePath,
    pollId,
    urls: JSON.stringify({
      pollsPage: `${basePath}api/v1/ppt/polls`,
      resetPoll: `${basePath}api/v1/poll/reset`,
      pollsList: `${basePath}api/v1/poll/list`,
      pageSettings: `${basePath}presentation/poll/page/settings`,
      authorizationPage: `${basePath}api/v1/ppt/authorization`,
      presentation: `${basePath}presentation/poll`,
    }),
  });
};

const pollConfig = (req, res) => {
  const { pollId } = req.query;
  res.render('ppt-addin/poll-config', {
    basePath,
    pollId,
    urls: JSON.stringify({
      pollsPage: `${basePath}api/v1/ppt/polls`,
      resetPoll: `${basePath}api/v1/poll/reset`,
      pollsList: `${basePath}api/v1/poll/list`,
      pageSettings: `${basePath}presentation/poll/page/settings`,
      authorizationPage: `${basePath}api/v1/ppt/authorization`,
      presentation: `${basePath}presentation/poll`,
    }),
  });
};

const polls = (req, res) => {
  res.render('ppt-addin/polls', {
    basePath,
    urls: JSON.stringify({
      resetPoll: `${basePath}api/v1/poll/reset`,
      pollsList: `${basePath}api/v1/poll/list`,
      authorizationPage: `${basePath}api/v1/ppt/authorization`,
      pollConfig: `${basePath}api/v1/ppt/poll-config`,
      qaConfig: `${basePath}api/v1/ppt/qa-config`,
      generalConfig: `${basePath}api/v1/ppt/general-config`,
      wordcloundIcon: `${basePath}static/img/icon-polltype-wordcloud.png`,
      qaIcon: `${basePath}static/img/icon-polltype-qa.png`,
      pollIcon: `${basePath}static/img/icon-polltype-poll.png`,
      presentation: `${basePath}presentation/poll`,
    }),
  });
};

module.exports = {
  authorization,
  qaConfig,
  pollConfig,
  generalConfig,
  polls,
};
