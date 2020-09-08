var PollSettings = (function(settingsURL, storage, req) {
  'use strict';

  function get() {
    return new Promise(function(y, n) {
      if (!settingsURL) n(new Error('settingURL is not defined'));
      req.get({
        url: settingsURL
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  }

  function init() {
    get().then(function(data) {
      storage.publish('pollSettings', data);
    }).catch(function(err) {
      // TODO: Noty?
    });
  }

  return {
    get: get,
    init: init
  }
})(pollSettingsLink, BrowserStorage, SecureRequest);
