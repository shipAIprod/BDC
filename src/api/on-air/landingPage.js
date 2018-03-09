

function getStaticPage(req, res) {
  res.render('staticOnAirLandingPage');
}

function getDynamicPage(req, res) {
  res.render('dynamicOnAirLandingPage');
}

export default {
  static: getStaticPage,
  dynamic: getDynamicPage
};