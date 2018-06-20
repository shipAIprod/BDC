var polyFillInitialized = false;

function queryStringToJSON(queryString) {
  if (queryString.indexOf('?') > -1) {
    queryString = queryString.split('?')[1];
  }
  var pairs = queryString.split('&');
  var result = {};
  pairs.forEach(function(pair) {
    pair = pair.split('=');
    result[pair[0]] = decodeURIComponent(pair[1] || '');
  });
  return result;
}

function showErrorMessage(message) {
  if (!message.length) return;
  $('.email-auth-error-message').text(message);
  $('.email-auth-error-message').fadeIn(500);
  hideLoader();
}


function hideErrorMessage() {
  $('.email-auth-error-message').text('');
  $('.email-auth-error-message').hide();
}

function validateSignUpFields(data, clb) {
  var errorMessage = '';
  if (!data.name) {
    errorMessage = 'Please provide your full name';
  } else if (!data.email) {
    errorMessage = 'Please provide an email';
  } else if (!Array.isArray(data.email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i))) {
    errorMessage = 'The entered email is invalid';
  } else if (!data.password) {
    errorMessage = 'Please provide a password';
  } else if (!data.birthday) {
    errorMessage = 'The date of birth you entered is invalid';
  } else if (!data.acceptTerms) {
    errorMessage = 'You need to accept the terms & conditions in order to sign up for the Trivial Takedown';
  } else {
    hideErrorMessage();
  }

  showErrorMessage(errorMessage);
  clb(errorMessage.length > 0);
}

function validateForSignIn(data, clb) {
  var errorMessage = '';
  if (!data.email) {
    errorMessage = 'Please provide an email';
  } else if (!data.password) {
    errorMessage = 'Please provide a password';
  } else {
    hideErrorMessage();
  }

  showErrorMessage(errorMessage);
  clb(errorMessage.length > 0);
}

function showLoader() {
  $(".loader-wrapper").fadeIn(250);
}

function hideLoader() {
  $(".loader-wrapper").fadeOut(250);
}

$(document).ready(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');
  $('.btn-facebook.sign-in').attr('href', gamification.getLink('facebookSignIn'));
  $('.forgot-password').attr('href', gamification.getLink('forgotPasswordTemplate'));

  $('.btn-signupwithemail').on('click', function(e) {
    e.preventDefault();

    $('.form-start').fadeOut(250, function() {
      $('.form-email').removeClass('signin').addClass('signup');
      $('.form-email').fadeIn(250);
      if (!polyFillInitialized) {
        $.webshims.polyfill();
        polyFillInitialized = true;
      }
    });
  });

  $('.btn-signinwithemail').on('click', function(e) {
    e.preventDefault();

    $('.form-start').fadeOut(250, function() {
      $('.form-email').removeClass('signup').addClass('signin');
      $('.form-email.signin').fadeIn(250);
    });
  });

  $('.btn-backtologin').on('click', function(e) {
    e.preventDefault();

    $('.form-email :input').val('').attr('checked', false);
    hideErrorMessage();
    $('.form-email').fadeOut(250, function() {
      $('.form-start').fadeIn(250);
    });
  });

  $('.form-email :input').keypress(function(e) {
    if (Number(e.which) === 13) {
      $('.form-email button[type="submit"]:visible').click();
      return false;
    }
  });

  $('.btn-skip').on('click', function(e) {
    e.preventDefault();

    hideErrorMessage();
    gamification.updateSkippedAccounts();
    window.location.href = gamification.getLink('play');
  });

  $('#signin').on('click', function(e) {
    e.preventDefault();
    var data = {
      email: $('.form-group .email').val(),
      password: $('.form-group .password').val()
    };

    validateForSignIn(data, function(err) {
      !err && gamification.signIn(data, function(err, data) {
        if(err) {
          return showErrorMessage('There was an error when trying to sign you in, please try again.');
        } else if(data && data.errorMessage) {
          return showErrorMessage(data.errorMessage);
        }
        gamification.saveUserInfo(data, 'email', toPlay);
      });
    });
  });

  $('#signup').on('click', function(e) {
    e.preventDefault();
    var data = {
      email: $('.form-group .email').val(),
      password: $('.form-group .password').val(),
      birthday: $('.form-group .birthday').val(),
      acceptTerms: $('#accept-terms').is(":checked"),
      name: $('.form-group .full-name').val(),
      zipCode: '',
      phoneNumber: '',
      optIns: '',
    };

    validateSignUpFields(data, function(err) {
      !err && gamification.signUp(data, function(err, data) {
        if(err) {
          return showErrorMessage('There was an error when trying to sign you up, please try again.');
        } else if(data && data.errorMessage) {
          return showErrorMessage(data.errorMessage);
        }
        gamification.saveUserInfo(data, 'email', toPlay);
      });
    });

  });

  $('.btn-terms').on('click', function(e) {
    e.preventDefault();
    openUrlInNewTab($(this).attr("href"));
  });

  $('.btn-privacy-policy').on('click', function(e) {
    e.preventDefault();
    openUrlInNewTab($(this).attr("href"));
  });

  function toPlay(err) {
    if (err) {
      return hideLoader();
    }
    window.location.href = gamification.getLink('play');
  }

  function openUrlInNewTab(url) {
    var win = window.open(url, '_blank');
    win.focus();
  }

  var queryString = window.location.search;
  var queryParameters = queryStringToJSON(queryString);

  if (queryParameters.error === 'under_18') {
    $('#under-18').fadeIn(500);
  } else if (queryParameters.authorization_token && queryParameters.refresh_token) {
    showLoader();
    gamification.refreshToken(queryParameters.refresh_token, function(err, data) {
      if (err || !data) {
        return hideLoader();
      }
      gamification.saveUserInfo(data, 'facebook', toPlay);
    });
  }
});
