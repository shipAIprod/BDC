var AddIn = (function($, Office, storage, urls) {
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
    var storeAvailable = info.platform && Office.context && Office.context.document;
    if (storeAvailable) {
      storage.newInstanceStore(Office.context.document.settings);
      $.post(urls.log, {message: JSON.stringify(Office)});
    }
    return storeAvailable;
  }

  function initialize(cb) {
    Office.onReady(function(info) {
      cb(setupStore(info));
    });
  }

  return {
    init: initialize,
    next: next
  };
})(jQuery, Office, BrowserStorage, urls);
