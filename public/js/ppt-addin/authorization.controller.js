var AuthorizationChecker = function (urls) {
  function checkAuthorization() {
    var token = localStorage.getItem('token');
    if (!token) {
      location.href = urls.authorizationPage;
    }
  }

  return {
    checkToken: checkAuthorization,
  };
}(urls);
