import * as templateLib from '../../lib/template';
import { hashCode } from '../../lib/utils';

const basePath = process.env.API_ROOT;

const authorization = (req, res) => {
  res.render('ppt-addin/pages/authorization', {
    basePath,
    environment: process.env.NODE_ENV,
    versionSuffix: `?v=${hashCode(process.env.RELEASE_DATE)}`,
    urls: JSON.stringify(templateLib.getPPTTemplateModel()),
  });
};

const main = (req, res) => {
  res.render('ppt-addin/pages/main', {
    basePath,
    environment: process.env.NODE_ENV,
    versionSuffix: `?v=${hashCode(process.env.RELEASE_DATE)}`,
    urls: JSON.stringify(templateLib.getPPTTemplateModel()),
  });
};

module.exports = {
  authorization,
  main,
};
