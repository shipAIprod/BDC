var SessionToken = (function(storage) {
  var token = storage.get('token') || "";

  function getToken() {
    return token;
  }

  function setToken() {
    //
  }

  function refreshToken() {
    //
  }

  return {
    get: getToken,
    refresh: refreshToken
  };
})(BrowserStorage);