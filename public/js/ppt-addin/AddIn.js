var AddIn = (function($, Office, storage, UiNotification, urls) {
'use strict';
  var routing = false;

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

  function onLogout() {
    if(routing) return;
    routing = true;
    console.log('onLogout', urls.authorizationPage);
    next(urls.authorizationPage);
  }

  function onLogin(userInfo) {
    if(routing) return;
    routing = true;
    var pollId = storage.get('currentPollId', true); // TODO: What happens if a different user signs in? We still have the old data here
    if(userInfo && !userInfo.phoneNumber) {
      next(urls.onboarding);
    } else if(pollId) {
      console.log('onLogin presentation', urls.presentation + '?id=' + pollId);
      next(urls.presentation + '?id=' + pollId);
    } else {
      console.log('onLogin main', urls.mainPage);
      next(urls.mainPage);
    }
  }

  function listenForAlerts() {
    setInterval(function() {
      var error = storage.get('socialAuthError');
      if(error) {
        UiNotification.new(error, {
          type: 'error',
          timeout: 'long',
        });
        storage.remove('socialAuthError');
      }
    }, 2000);
  }

  function setupStore(info) {
    var storeAvailable = info.platform && Office.context && Office.context.document;
    console.log('setupStore', info.platform, Office.context.document);
    if (storeAvailable) {
      storage.newInstanceStore(Office.context.document.settings);
    }
    return storeAvailable;
  }

  function initialize(cb) {
    Office.initialize = function () {};
    Office.onReady(function(info) {
      $(document).ready(function () {
        console.log('Office Env:', info);
        cb(setupStore(info));
        listenForAlerts();
      });
    });
  }

  return {
    init: initialize,
    next: next,
    onLogout: onLogout,
    onLogin: onLogin
  };
})(jQuery, Office, BrowserStorage, UiNotification, urls);
