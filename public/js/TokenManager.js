var TokenManager = (function(embedId, storage) {
  'use strict';

  var get = function() {
    return {
      session: storage.get('token') || '',
      link: embedId || '',
      authToken: storage.get('userToken') || ''
    };
  };

  var set = function() {
    //...
  };

  return {
    get: get,
    set: set
  };
})(getParameterByName('eId'), BrowserStorage);