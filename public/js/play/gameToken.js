var GameToken = (function(storage) {
  'use strict';

  function getToken() {
    return storage.get('authorization_token') || "";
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