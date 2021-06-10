import model from '../../controllers/model/template';
import { hashCode } from '../../lib/utils';

const basePath = process.env.API_ROOT;

const authorization = (req, res) => {
  res.render('ppt-addin/pages/authorization', {
    basePath,
    environment: process.env.NODE_ENV,
    versionSuffix: `?v=${hashCode(process.env.RELEASE_DATE)}`,
    urls: JSON.stringify(model.getPPT()),
  });
};

const main = (req, res) => {
  res.render('ppt-addin/pages/main', {
    basePath,
    environment: process.env.NODE_ENV,
    versionSuffix: `?v=${hashCode(process.env.RELEASE_DATE)}`,
    urls: JSON.stringify(model.getPPT()),
  });
};

module.exports = {
  authorization,
  main,
};
