var Authentication = function (UiNotification) {
  'use strict';

  function performLogin(email, password, cb) {
    var error;
    var response;
    $.ajax({
      method: 'POST',
      url: urls.auth,
      data: JSON.stringify({
        email: email,
        password: password,
      }),
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      success: function (response) {
        cb(null, response);
      },
      error: function (err, message) {
        UiNotification.new('Incorrect email/password', {
          type: 'error',
          timeout: true,
        });
        cb(err, null);
      },
    });
  }

  function checkAuthorization() {
    var token = AddInSettings.get('token');
    return !!token;
  }

  function setAuthorizationParameters(provider, type, origin) {
    AddInSettings.set('provider', provider);
    AddInSettings.set('type', type);
    AddInSettings.set('origin', origin);
  }

  function initializeActionHandlers() {
    $('#fb-button').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('facebook', 'signin', 'ppt');
      next(urls.facebook);
    });

    $('.btn-google').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('google', 'signin', 'ppt');
      next(urls.google);
    });

    $('#login-form').submit(function (e) {
      e.preventDefault();
      var email = $(this).find('[name=email]').val();
      var password = $(this).find('[name=password]').val();
      performLogin(email, password, function (err, data) {
        if (!err && data && data.token) {
          AddInSettings.set('token', data.token);
          AddInSettings.set('name', data.user.name);
          AddInSettings.set('logo', data.user.logo);
          reRoute();
        }
      });
    });

    $('#signup').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('self', 'signup', 'ppt');
      next(urls.signup);
    });
  }

  function next(url) {
    AddInSettings.saveAsync(function(result) {
      if(result && result.status === Office.AsyncResultStatus.Failed) {
        return UiNotification.new('Failed to save settings', {
          type: 'error',
          timeout: true,
        });
      }
      location.href = url;
    });
  }

  function reRoute() {
    if(!checkAuthorization()) return;
    var pollId = AddInSettings.get('currentPollId');
    if(pollId) {
      next(urls.presentation + '?id=' + pollId);
    } else {
      next(urls.mainPage);
    }
  }

  function initialize () {
    // TODO: If routed here from social auth, check for pollId
    reRoute();
    initializeActionHandlers();
  }

  return {
    init: initialize,
    isAuthorized: checkAuthorization,
  };
}(UiNotification);
