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
    var pollId = storage.get('currentPollId', true);
    console.log('currentPollId', pollId);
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

  function getStore(cb, retries) {
    retries = retries || 0;
    if(!Office.context ||
       !Office.context.document ||
       !Office.context.document.settings) {
      if(retries === 75) return cb(false);
      setTimeout(function() {
        getStore(cb, ++retries);
      }, 100);
    } else {
      console.log('retries', retries);
      cb(Office.context.document.settings);
    }
  }

  function getActiveFileView(cb) {
    Office.context.document.getActiveViewAsync(function (asyncResult) {
      cb(asyncResult.status === "failed" ? 'read' : asyncResult.value);
    });
  }

  function setupStore(info, cb) {
    var storeAvailable = info.host && info.platform;
    console.log('setupStore', storeAvailable);
    if(!storeAvailable) return cb(false);
    getStore(function(store) {
      store && storage.newInstanceStore(store);
      getActiveFileView(function(mode) {
        storage.setInstanceMode(mode);
        cb(typeof store === 'object');
      });
    });
  }

  function initialize(cb) {
    Office.initialize = function () {};
    Office.onReady(function(info) {
      $(document).ready(function () {
        console.log('Office Env:', info);
        setupStore(info, function(ready) {
          cb(ready);
        });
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
