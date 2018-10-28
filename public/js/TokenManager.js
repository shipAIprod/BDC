var TokenManager = (function(embedId) {
  'use strict';

  var storage = function() {
    var service = BrowserStorage;
    if(typeof AddInSettings !== 'undefined') {
      service = AddInSettings;
    }
    return service;
  };

  var get = function() {
    var storageService = storage();
    return {
      session: storageService && storageService.get('token') || "",
      link: embedId || ""
    };
  };

  var set = function() {
    //...
  };

  return {
    get: get,
    set: set
  };
})(getParameterByName('eId'));