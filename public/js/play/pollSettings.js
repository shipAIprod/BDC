var PollSettings = (function(settingsURL, previewData, demoMode, storage, req) {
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
    if ((demoMode || !settingsURL) && previewData) {
      storage.publish('pollSettings', { pollInfo: JSON.parse(previewData) } );
    } else {
      get()
      .then(function(data) {
        storage.publish('pollSettings', data);
      }).catch(function(err) {
        // TODO: Noty?
      });
    }
  }

  return {
    get: get,
    init: init
  }
})(pollSettingsLink, previewData, demoMode, BrowserStorage, SecureRequest);
