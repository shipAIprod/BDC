var Authorization = function () {
  'use strict';

  function initializeActoinHandlers() {
    $('#fb-button').on('click', function (e) {
      e.preventDefault();
      localStorage.setItem('provider', 'facebook');
      localStorage.setItem('type', 'signin');
      location.href = urls.facebook;
    });
  }

  function initialize () {
    initializeActoinHandlers();

    $('#login-form').submit(function (e) {
      e.preventDefault();
      $.ajax({
        method: 'POST',
        url: urls.auth,
        data: JSON.stringify({
          email: $(e.target).find('[name=email]').val(),
          password: $(e.target).find('[name=password]').val(),
        }),
        dataType: 'json',
        contentType: 'application/json; charset=utf-8',
        success: function (data) {
          if (data && data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('name', data.user.name);
            localStorage.setItem('userId', data.user.id);
            location.href = urls.pollsPage;
          }
        },
        error: function (err, message) {
          console.log(err, message);
        },
      });
    });
  }

  return {
    init: initialize,
  };
}();
