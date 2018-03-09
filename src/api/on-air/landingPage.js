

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

export default {
  static: getStaticPage,
  dynamic: getDynamicPage
};