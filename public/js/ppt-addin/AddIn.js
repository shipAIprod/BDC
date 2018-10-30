var AddIn = (function($, Office, storage) {
'use strict';

  function next(url) {
    storage.save(function(result) {
      if (result && result.status === Office.AsyncResultStatus.Failed) {
        return UiNotification.new('Failed to save settings', {
          type: 'error',
          timeout: true,
        });
      }
      location.href = url;
    });
  }

  function setupStore(info) {
    if (info.platform) {
      storage.updateStore(Office.context.document.settings);
    }
  }

  function initialize(cb) {
    Office.onReady(function(info) {
      setupStore(info);
      cb();
    });
  }

  return {
    init: initialize,
    next: next,
  };
})(jQuery, Office, BrowserStorage);
