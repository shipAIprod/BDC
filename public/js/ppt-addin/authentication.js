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
    var token = localStorage.getItem('token');
    return !!token;
  }

  function setAuthorizationParameters(provider, type, origin) {
    localStorage.setItem('provider', provider);
    localStorage.setItem('type', type);
    localStorage.setItem('origin', origin);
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
          localStorage.setItem('token', data.token);
          localStorage.setItem('name', data.user.name);
          localStorage.setItem('userId', data.user.id);
          localStorage.setItem('logo', data.user.logo);
          location.href = urls.mainPage;
        }
      });
    });

    $('#signup').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('self', 'signup', 'ppt');
      location.href = '/api/v1/registration/signup';
    });
  }

  function initialize () {
    initializeActionHandlers();
  }

  return {
    init: initialize,
    isAuthorized: checkAuthorization,
  };
}(UiNotification);
