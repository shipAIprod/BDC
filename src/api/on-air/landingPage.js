

function getStaticPage(req, res) {
  res.render('staticOnAirLandingPage', {
    basePath: process.env.API_ROOT
  });
}

function getDynamicPage(req, res) {
  res.render('dynamicOnAirLandingPage', {
    basePath: process.env.API_ROOT
  });
}

function getProducerPage(req, res) {
  res.render('on-air/producer', {
    basePath: process.env.API_ROOT,
    accountName: req.user.accountName
  });
}

export default {
  static: getStaticPage,
  dynamic: getDynamicPage,
  producer: getProducerPage
};
