var AddIn = (function($, Office, storage, UiNotification, urls, request) {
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

  function listenForPostMessages() {
    var ORIGIN = 'https://docs.google.com';
    function listener(event) {
      if (event.origin !== ORIGIN) {
        return;
      }
      var response = JSON.parse(event.data);
      if (response['command']) {
        if (response['command'] === 'generateGetEmbedLink') {
          request.post({
            url: `${urls.presentation}/link`,
            data: {
              id: response['pollId'],
            },
            contentType: 'application/json',
          }, function(err, data) {
            if (!err && data) {
              var linkData = JSON.parse(data);
              window.parent && window.parent.postMessage(
                JSON.stringify({'embedLink': `${process.env.API_ROOT}presentation/poll?eId=${linkData.hash}`}),
                'https://docs.google.com'
              );
            }
          });
        }
      }
    }

    addEventListener("message", listener, false);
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
        googleSlidesReady() && listenForPostMessages();
      });
    });
  }

  return {
    init: initialize,
    next: next,
    onLogout: onLogout,
    onLogin: onLogin
  };
})(jQuery, Office, BrowserStorage, UiNotification, urls, SecureRequest);
