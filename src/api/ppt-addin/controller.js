const basePath = process.env.API_ROOT;

const authorization = (req, res) => {
  res.render('ppt-addin/authorization', { basePath });
};

const configOpenended = (req, res) => {
  res.render('ppt-addin/config-openended', { basePath });
};

const polls = (req, res) => {
  res.render('ppt-addin/polls', { basePath });
};

module.exports = {
  authorization,
  configOpenended,
  polls,
};
