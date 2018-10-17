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
      location.href = urls.facebook;
    });

    $('.btn-google').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('google', 'signin', 'ppt');
      location.href = urls.google;
    });

    $('#login-form').submit(function (e) {
      e.preventDefault();
      var email = $(this).find('[name=email]').val();
      var password = $(this).find('[name=password]').val();
      performLogin(email, password, function (err, data) {
        if (!err && data && data.token) {
          AddInSettings.set('token', data.token);
          AddInSettings.set('name', data.user.name);
          AddInSettings.set('userId', data.user.id);
          AddInSettings.set('logo', data.user.logo);
          location.href = urls.mainPage; // TODO: Here we should check for currentPollId
        }
      });
    });

    $('#signup').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('self', 'signup', 'ppt');
      location.href = urls.signup;
    });
  }

  function reRoute(dontRouteToPollsPage) {
    dontRouteToPollsPage = dontRouteToPollsPage || false;
    var pollId = AddInSettings.get('currentPollId');
    if(pollId) {
      // TODO: Route to the presentation page
    } else if(!dontRouteToPollsPage) {
      // TODO: Route to polls page
    }
  }

  function initialize () {
    // TODO: If routed here from social auth, check for pollId
    reRoute(true);
    initializeActionHandlers();
  }

  return {
    init: initialize,
    isAuthorized: checkAuthorization,
  };
}(UiNotification);
