var GameToken = (function(storage) {
  var token = storage.get('authorization_token') || "";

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