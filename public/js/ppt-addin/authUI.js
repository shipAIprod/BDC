(function(links, addIn, storage, notice, auth) {
'use strict';

  function sendForgotPasswordRequest() {
    if (!$('.forgot-password-email').val() || !$('.forgot-password-email')[0].checkValidity()) {
      return notice.new('Please check your email and try again', {
        type: 'error',
        timeout: true,
      });
    }
    auth.sendPasswordResetEmail($('.forgot-password-email').val(), function(err, response) {
      if (err) {
        notice.new('Please check your email and try again', {
          type: 'error',
          timeout: true,
        });
      } else {
        notice.new('Please check your email, we have sent a password reset link', {
          type: 'success',
          timeout: true,
        });
      }
    });
  }

  function loginUser(form) {
    var email = $(form).find('[name=email]').val();
    var password = $(form).find('[name=password]').val();
    auth.emailAuth('signin');
    auth.login(email, password, function (err, data) {
      if (err) {
        notice.new('Incorrect email/password', {
          type: 'error',
          timeout: true,
        });
      } else {
        addIn.onLogin(data.user);
      }
    });
  }

  $('#fb-button').on('click', function (e) {
    e.preventDefault();
    auth.facebookAuth();
  });

  $('.btn-google').on('click', function (e) {
    e.preventDefault();
    auth.googleAuth();
  });

  $('.btn-microsoft').on('click', function (e) {
    e.preventDefault();
    auth.microsoftAuth();
  });

  $('#login-form').submit(function (e) {
    e.preventDefault();
    loginUser(this);
  });

  $('#forgot-password-form').submit(function (e) {
    e.preventDefault();
    sendForgotPasswordRequest();
  });

  $('#signup').on('click', function (e) {
    e.preventDefault();
    auth.emailAuth('signup');
    console.log('emailSignUp', urls.signup);
    addIn.next(urls.signup);
  });
})(urls, AddIn, BrowserStorage, UiNotification, Authentication);
