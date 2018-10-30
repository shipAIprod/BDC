var Authentication = function ($, UiNotification, addIn) {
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
    var token = BrowserStorage.get('token');
    return !!token;
  }

  function setAuthorizationParameters(provider, type, origin) {
    BrowserStorage.set('provider', provider);
    BrowserStorage.set('type', type);
    BrowserStorage.set('origin', origin);
  }

  function initializeActionHandlers() {
    $('#fb-button').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('facebook', 'signin', 'ppt');
      addIn.next(urls.facebook);
    });

    $('.btn-google').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('google', 'signin', 'ppt');
      addIn.next(urls.google);
    });

    $('#login-form').submit(function (e) {
      e.preventDefault();
      var email = $(this).find('[name=email]').val();
      var password = $(this).find('[name=password]').val();
      performLogin(email, password, function (err, data) {
        if (!err && data && data.token) {
          BrowserStorage.set('token', data.token);
          BrowserStorage.set('name', data.user.name);
          BrowserStorage.set('logo', data.user.logo);
          reRoute();
        }
      });
    });

    $('#signup').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('self', 'signup', 'ppt');
      addIn.next(urls.signup);
    });
  }

  function logout() {
    BrowserStorage.remove('token');
    BrowserStorage.remove('currentPollId');
    BrowserStorage.remove('name');
    BrowserStorage.remove('userId');
    BrowserStorage.remove('logo');
    addIn.next(urls.authorizationPage);
  }

  function listenFor401() {
    $(document).ajaxComplete(function(ev, xhr, details) {
      if(xhr.status === 401 && details.url.indexOf(window.location.host) !== -1) {
        logout();
      }
    });
  }

  function reRoute() {
    if(!checkAuthorization()) return;
    var pollId = BrowserStorage.get('currentPollId');
    if(pollId) {
      addIn.next(urls.presentation + '?id=' + pollId);
    } else {
      addIn.next(urls.mainPage);
    }
  }

  function initialize () {
    // TODO: If routed here from social auth, check for pollId
    listenFor401();
    reRoute();
    initializeActionHandlers();
  }

  return {
    init: initialize,
    logout: logout,
    isAuthorized: checkAuthorization,
  };
}(jQuery, UiNotification, AddIn);
