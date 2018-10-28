var storageService = localStorage;
if(typeof AddInSettings !== 'undefined') {
  storageService = AddInSettings;
} else if(typeof BrowserStorage !== 'undefined') {
  storageService = BrowserStorage;
}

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
})(storageService, getParameterByName('eId'));