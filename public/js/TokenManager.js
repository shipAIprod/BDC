var TokenManager = (function(storage, embedId) {
  'use strict';

  var sessionToken = storage.getItem('token') || "";
  var linkToken = embedId || "";

  var get = function() {
    return {
      session: sessionToken,
      link: linkToken
    };
  };

  var set = function() {
    //...
  };

  return {
    get: get,
    set: set
  };
})(localStorage, getParameterByName('eId'));