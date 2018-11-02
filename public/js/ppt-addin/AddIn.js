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
    Office.initialize = function() {
      if (OfficeHelpers.Authenticator.isAuthDialog()) return;
      var authenticator = new OfficeHelpers.Authenticator();
      authenticator.endpoints.registerFacebookAuth('773563192653801');
      //authenticator.endpoints.registerGoogleAuth('client id here');
    };
  }

  return {
    init: initialize,
    next: next,
  };
})(jQuery, Office, BrowserStorage);
