const basePath = process.env.API_ROOT;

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

const configOpenended = (req, res) => {
  res.render('ppt-addin/config-openended', { basePath });
};

const polls = (req, res) => {
  res.render('ppt-addin/polls', {
    basePath,
    urls: JSON.stringify({
      resetPoll: `${basePath}api/v1/poll/reset`,
      pollsList: `${basePath}api/v1/poll/list`,
      authorizationPage: `${basePath}api/v1/ppt/authorization`,
      wordcloundIcon: `${basePath}static/img/icon-polltype-wordcloud.png`,
      qaIcon: `${basePath}static/img/icon-polltype-qa.png`,
      pollIcon: `${basePath}static/img/icon-polltype-poll.png`,
    }),
  });
};

module.exports = {
  authorization,
  configOpenended,
  polls,
};
