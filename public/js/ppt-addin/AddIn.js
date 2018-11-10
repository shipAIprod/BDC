var AddIn = (function($, Office, storage, urls) {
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
    var storeAvailable = info.platform && Office.context && Office.context.document;
    if (storeAvailable) {
      storage.setSource(Office.context.document.settings);
      $.post(urls.log, {message: JSON.stringify(Office)});
    }
    return storeAvailable;
  }

  function initialize(cb) {
    Office.onReady(function(info) {
      cb(setupStore(info));
    });
    /*
    Office.initialize = function() {
      if (OfficeHelpers.Authenticator.isAuthDialog()) return;
      officeAuthHelper = new OfficeHelpers.Authenticator();
      officeAuthHelper.endpoints.registerFacebookAuth('773563192653801');
      //officeAuthHelper.endpoints.registerGoogleAuth('client id here');
    };
    */
  }

  function getAuthenticator() {
    return officeAuthHelper;
  }

  return {
    init: initialize,
    next: next,
    OfficeAuthHelper: getAuthenticator
  };
})(jQuery, Office, BrowserStorage, templateLinks);
