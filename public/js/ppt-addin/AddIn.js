var AddIn = (function($, Office, storage) {
'use strict';
  var officeAuthHelper;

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
    if (info.platform && Office.context && Office.context.document) {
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
      officeAuthHelper = new OfficeHelpers.Authenticator();
      officeAuthHelper.endpoints.registerFacebookAuth('773563192653801');
      //officeAuthHelper.endpoints.registerGoogleAuth('client id here');
    };
  }

  function getAuthenticator() {
    return officeAuthHelper;
  }

  return {
    init: initialize,
    next: next,
    OfficeAuthHelper: getAuthenticator
  };
})(jQuery, Office, BrowserStorage);
