var TokenManager = (function(storage, embedId) {
  'use strict';

  const sessionToken = storage.getItem('token') || "";
  const linkToken = embedId || "";

  const get = function() {
    return {
      session: sessionToken,
      link: linkToken
    };
  };

  const set = function() {
    //...
  };

  return {
    get: get,
    set: set
  };
})(localStorage, getParameterByName('eId'));