import model from '../../controllers/model/template';

const basePath = process.env.API_ROOT;

const authorization = (req, res) => {
  res.render('ppt-addin/pages/authorization', {
    basePath,
    environment: process.env.NODE_ENV,
    urls: JSON.stringify(model.getPPT()),
  });
};

const main = (req, res) => {
  res.render('ppt-addin/pages/main', {
    basePath,
    environment: process.env.NODE_ENV,
    urls: JSON.stringify(model.getPPT()),
  });
};

module.exports = {
  authorization,
  main,
};
