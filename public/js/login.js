function queryStringToJSON(queryString) {
  if (queryString.indexOf('?') > -1) {
    queryString = queryString.split('?')[1];
  }
  let pairs = queryString.split('&');
  let result = {};
  pairs.forEach(function(pair) {
    pair = pair.split('=');
    result[pair[0]] = decodeURIComponent(pair[1] || '');
  });
  return result;
}

function refreshToken(refreshToken, cb) {
  if (!refreshTokenLink) {
    typeof cb === 'function' && cb(false);
    return;
  }
  $.ajax({
    url: refreshTokenLink + refreshToken,
    type: 'GET',
    success: function(data) {
      console.log('data', data);
      typeof cb === 'function' && cb(data);
    },
    error: function(err) {
      typeof cb === 'function' && cb(false);
      console.log('err', err);
    }
  });
}

function getUserData(userId, callback) {
  var authToken = localStorage.getItem('authorization_token');

  if (!authToken || !voterInfoLink) {
    typeof callback === 'function' && callback(false);
    return;
  }
  $.ajax({
    url: voterInfoLink + userId,
    type: 'GET',
    headers: {
      'Authorization': authToken
    },
    success: function(data) {
      localStorage.setItem('voterName', data.name);
      callback(true);
    },
    error: function(err) {
      typeof callback === 'function' && callback(false);
      console.log('err', err);
    }
  });
}

function setAuthToken(authToken) {
  localStorage.setItem('authorization_token', authToken);
  localStorage.setItem('authType', 'facebook');
}

function redirectToPlayPage() {
  window.location.href = window.location.origin + window.location.pathname.replace('login', '');
}

function saveUserId(id) {
  localStorage.setItem('userId', id);
}

function doSignIn(email, password) {
  showLoader();
  $.ajax({
    url: voterSignIn,
    type: 'POST',
    data: {
      email: email,
      password: password
    },
    success: function(data) {
      hideLoader();
      if (data && data.errorMessage) {
        showErrorMessage(data.errorMessage);
        return;
      }
      saveUserId(data.userId);
      emailAuthSucceed(data.token);
    },
    error: function(err) {
      hideLoader();
      showErrorMessage('There was an error when trying to sign you up, please try again.');
    }
  });
}

function doSignUp(data) {
  showLoader();
  $.ajax({
    url: voterSignUp,
    type: 'POST',
    data: {email: data.email,
      password: data.password,
      birthday: data.birthday
    },
    success: function(data) {
      hideLoader();
      if (data && data.errorMessage) {
        showErrorMessage(data.errorMessage);
        return;
      }
      emailAuthSucceed(data.token);
    },
    error: function(err) {
      hideLoader();
      showErrorMessage('There was an error when trying to sign you up, please try again.');
    }
  });
}

function emailAuthSucceed(token) {
  localStorage.setItem('authorization_token', token);
  localStorage.setItem('authType', 'email');
  redirectToPlayPage();
}

function showErrorMessage(message) {
  $('.email-auth-error-message').text(message);
  $('.email-auth-error-message').fadeIn(500);
}


function hideErrorMessage() {
  $('.email-auth-error-message').text('');
  $('.email-auth-error-message').hide();
}

function validateSignUpFields(data, clb) {
  if (!data.email) {
    showErrorMessage('Please provide an email');
    return;
  }

  const emailValidity = data.email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);
  if (!emailValidity || !emailValidity.length) {
    showErrorMessage('The entered email is invalid');
    return;
  }
  if (!data.password) {
    showErrorMessage('Please provide a password');
    return;
  }

  if (!data.birthday) {
    showErrorMessage('The date of birth you entered is invalid');
    return;
  }

  if (!data.acceptTerms) {
    showErrorMessage('You need to accept the terms & conditions in order to sign up for the Trivial Takedown');
    return;
  }
  hideErrorMessage();

  typeof clb ==='function' && clb();
}

function validateForSignIn(email, password, clb) {
  if (!email) {
    showErrorMessage('Please write an email');
    return;
  }
  if (!password) {
    showErrorMessage('Please provide a password');
    return;
  }

  hideErrorMessage();

  typeof clb ==='function' && clb();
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

  $('.btn-signupwithemail').on('click', function(e) {
    e.preventDefault();

    $('.form-start').fadeOut(250, function() {
      $('.form-email').removeClass('signin').addClass('signup');
      $('.form-email').fadeIn(250);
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

    $('.form-email').fadeOut(250, function() {
      $('.form-start').fadeIn(250);
    });
  });

  $('.btn-skip').on('click', function(e) {
    e.preventDefault();
    hideErrorMessage();
    redirectToPlayPage();
    localStorage.removeItem('authorization_token');
  });

  $('#signin').on('click', function(e) {
    e.preventDefault();
    let email = $('.form-group .email').val();
    let password = $('.form-group .password').val();
    validateForSignIn(email, password, () => {
      doSignIn(email, password);
    });
  });

  $('#signup').on('click', function(e) {
    e.preventDefault();
    const signUpData = {};
    signUpData.email = $('.form-group .email').val();
    signUpData.password = $('.form-group .password').val();
    signUpData.birthday = $('.form-group .birthday').val();
    signUpData.acceptTerms = $('#accept-terms').is(":checked");
    validateSignUpFields(signUpData, () => {
      doSignUp(signUpData);
    });

  });

  let queryString = window.location.search;
  let queryParameters = queryStringToJSON(queryString);

  if (queryParameters.error === 'under_18') {
    $('#under-18').fadeIn(500);
  } else if (queryParameters.authorization_token && queryParameters.refresh_token) {
    showLoader();
    refreshToken(queryParameters.refresh_token, (data) => {
      if (!data) hideLoader();
      setAuthToken(data.authorization_token);
      saveUserId(data.id);
      getUserData(data.id, function(succeed) {
        if (!succeed) hideLoader();
        redirectToPlayPage();
      });
    });
  }

});
