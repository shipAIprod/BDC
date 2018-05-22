const basePath = process.env.API_ROOT;

const authorization = (req, res) => {
  res.render('ppt-addin/authorization', { basePath });
};

module.exports = {
  authorization,
};
