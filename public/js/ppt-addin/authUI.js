(function(links, addIn, storage, notice, auth) {
'use strict';

  $('#fb-button').on('click', function (e) {
    e.preventDefault();
    auth.facebookAuth();
  });

  $('.btn-google').on('click', function (e) {
    e.preventDefault();
    auth.googleAuth();
  });

  $('#login-form').submit(function (e) {
    e.preventDefault();
    var email = $(this).find('[name=email]').val();
    var password = $(this).find('[name=password]').val();
    auth.login(email, password, function (err, data) {
      if (err) {
        notice.new('Incorrect email/password', {
          type: 'error',
          timeout: true,
        });
      } else {
        addIn.onLogin();
      }
    });
  });

  $('#signup').on('click', function (e) {
    e.preventDefault();
    auth.onSignUp('ppt');
    addIn.next(links.signup);
  });

  $('.reset-password-link').on('click', function(e) {
    e.preventDefault();
    if(!$('.forgot-password-email').val() || !$('.forgot-password-email')[0].checkValidity()) {
      return notice.new('Please check your email and try again', {
        type: 'error',
        timeout: true,
      });
    }
    auth.sendPasswordResetEmail($('.forgot-password-email').val(), function(err, response) {
      if(err) {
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
  });

  setInterval(function() {
    var error = storage.get('socialAuthError', true);
    if(error) {
      notice.new(error, {
        type: 'error',
        timeout: 'long',
      });
      storage.remove('socialAuthError');
    }
  }, 2000);
})(urls, AddIn, BrowserStorage, UiNotification, Authentication);
