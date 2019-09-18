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

  function getEmbedLinkByPollId(pollId, cb) {
    request.get({
      url: urls.presentationLink +'?id=' + pollId,
      contentType: 'application/json'
    }, function(err, data) {
      cb(err, data);
    });
  }

  function createEmbedLinkByPollId(pollId, cb) {
    request.post({
      url: urls.presentationLink,
      data: JSON.stringify({
        id: pollId,
      }),
      contentType: 'application/json'
    }, function(err, linkData) {
      cb(err, linkData);
    });
  }

  function listenForPostMessages() {
    var ORIGIN = 'https://docs.google.com';
    var sendEmbedLinkViaPostMessage = function(link) {
      window.parent && window.parent.postMessage(
        JSON.stringify({'embedLink': urls.serverOrigin + link}),
        'https://docs.google.com'
      );
    };
    var listener = function (event) {
      if (event.origin !== ORIGIN) {
        return;
      }
      try {
        var response = JSON.parse(event.data),
            pollId = parseInt(response['pollId']);
        if (response['command'] && response['command'] === 'generateGetEmbedLink' && !isNaN(pollId)) {
          getEmbedLinkByPollId(pollId, function(err, data) {
            if (err) return;
            if (!data || !data.link) {
              createEmbedLinkByPollId(pollId, function(err, data) {
                if (!err && data) {
                  sendEmbedLinkViaPostMessage(data.link);
                }
              });
            } else {
              sendEmbedLinkViaPostMessage(data.link);
            }
          });
        }
      } catch (error) {
        console.log('error', error);
      }
    };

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
