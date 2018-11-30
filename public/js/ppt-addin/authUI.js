(function() {
  $('#fb-button').on('click', function (e) {
    e.preventDefault();
    Authentication.facebookAuth();
  });

  $('.btn-google').on('click', function (e) {
    e.preventDefault();
    Authentication.googleAuth();
  });

  $('#login-form').submit(function (e) {
    e.preventDefault();
    var email = $(this).find('[name=email]').val();
    var password = $(this).find('[name=password]').val();
    Authentication.login(email, password, function (err, data) {
      if (err) {
        UiNotification.new('Incorrect email/password', {
          type: 'error',
          timeout: true,
        });
      } else {
        AddIn.onLogin();
      }
    });
  });

  $('#signup').on('click', function (e) {
    e.preventDefault();
    Authentication.onSignUp('ppt');
    AddIn.next(urls.signup);
  });

  $('.reset-password-link').on('click', function(e) {
    e.preventDefault();
    if(!$('.forgot-password-email').val() || !$('.forgot-password-email')[0].checkValidity()) {
      return UiNotification.new('Please check your email and try again', {
        type: 'error',
        timeout: true,
      });
    }
    Authentication.sendPasswordResetEmail($('.forgot-password-email').val(), function(err, response) {
      if(err) {
        UiNotification.new('Please check your email and try again', {
          type: 'error',
          timeout: true,
        });
      } else {
        UiNotification.new('Please check your email, we have sent a password reset link', {
          type: 'success',
          timeout: true,
        });
      }
    });
  });
})();