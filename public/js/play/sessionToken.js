var SessionToken = (function(storage) {
  var token = storage.get('token') || '';
  var userToken = storage.get('userToken') || '';

  function getToken() {
    return token;
  }

  function getUserToken() {
    return userToken;
  }

  function setToken() {
    //
  }

  function refreshToken() {
    //
  }

  return {
    get: getToken,
    getUserToken: getUserToken,
    refresh: refreshToken
  };
})(BrowserStorage);