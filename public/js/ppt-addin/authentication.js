var Authentication = function (UiNotification) {
  'use strict';

  function performLogin(email, password, cb) {
    $.ajax({
      method: 'POST',
      url: urls.auth,
      data: JSON.stringify({
        email: email,
        password: password,
      }),
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      success: cb,
      error: function (err, message) {
        console.log(err, message);
        UiNotification.new('Authorization failed', {
          type: 'error',
          timeout: true,
        });
      },
    });
  }

  function checkAuthorization() {
    var token = localStorage.getItem('token');
    if (!token) {
      location.href = urls.authorizationPage;
    }
  }

  function initializeActionHandlers() {
    $('#fb-button').on('click', function (e) {
      e.preventDefault();
      localStorage.setItem('provider', 'facebook');
      localStorage.setItem('type', 'signin');
      location.href = urls.facebook;
    });

    $('#login-form').submit(function (e) {
      e.preventDefault();
      var email = $(e.target).find('[name=email]').val();
      var password = $(e.target).find('[name=password]').val();
      performLogin(email, password, function (data) {
        if (data && data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('name', data.user.name);
          localStorage.setItem('userId', data.user.id);
          location.href = urls.pollsPage;
        }
      });
    });
  }

  function initialize () {
    initializeActionHandlers();
  }

  return {
    init: initialize,
    checkToken: checkAuthorization,
  };
}(UiNotification);
