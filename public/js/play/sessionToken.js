var SessionToken = (function(storage) {
  var token = storage.get('token') || '';
  var apiToken = storage.get('apiToken') || '';

  function getToken() {
    return token;
  }

  function getApiToken() {
    return apiToken;
  }

  function setToken() {
    //
  }

  function refreshToken() {
    //
  }

  return {
    get: getToken,
    getApiToken: getApiToken,
    refresh: refreshToken
  };
})(BrowserStorage);