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
  $.ajax({
    url: refreshTokenLink + refreshToken,
    type: 'GET',
    success: function(data) {
      console.log('data', data);
      typeof cb === 'function' && cb(data);
    },
    error: function(err) {
      console.log('err', err);
    }
  });
}

function getUserData(userId, callback) {
  var authToken = localStorage.getItem('authorization_token');

  if (!authToken) return;
  $.ajax({
    url: voterInfoLink + userId,
    type: 'GET',
    headers: {
      'Authorization': authToken
    },
    success: function(data) {
      localStorage.setItem('voterName', data.name);
      callback();
    },
    error: function(err) {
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

function doSignIn(email, password) {
  $.ajax({
    url: 'https://votel.excitem.com/user/signin',
    type: 'POST',
    data: {email, password},
    success: function(data) {
      if (data && data.errorMessage) {
        showErrorMessage(data.errorMessage);
        return;
      }
      localStorage.setItem('authorization_token', data.token);
      localStorage.setItem('authType', 'email');
      redirectToPlayPage()
    },
    error: function(err) {
      showErrorMessage('error when trying to sign up you, please try again');
      console.log('err', err);
    }
  });
}

function doSignUp(email, password, birthday) {
  $.ajax({
    url: 'https://votel.excitem.com/user/signup',
    type: 'POST',
    data: {email, password, birthday},
    success: function(data) {
      if (data && data.errorMessage) {
        showErrorMessage(data.errorMessage);
        return;
      }
      localStorage.setItem('authorization_token', data.token);
      localStorage.setItem('authType', 'email');
      redirectToPlayPage()
    },
    error: function(err) {
      showErrorMessage('error when trying to sign up you, please try again');
      console.log('err', err);
    }
  });
}

function showErrorMessage(message) {
  $('.email-auth-error-message').text(message);
  $('.email-auth-error-message').fadeIn(500);
}


function hideErrorMessage() {
  $('.email-auth-error-message').text('');
  $('.email-auth-error-message').fadeOut(250);
}

function validateSignUpFields(email, password, birthday, acceptTerms, clb) {
  if (!email) {
    showErrorMessage('please write an email');
    return;
  }

  const emailValidity = email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);
  if (!emailValidity || !emailValidity.length) {
    showErrorMessage('Invalid email');
    return;
  }
  if (!password) {
    showErrorMessage('Please provide a password');
    return;
  }

  if (!birthday) {
    showErrorMessage('Invalid date of birth');
    return;
  }

  if (!acceptTerms) {
    showErrorMessage('You should accept Terms and conditions to sign up');
    return;
  }
  hideErrorMessage();

  typeof clb ==='function' && clb();
}

function validateForSignIn(email, password, clb) {
  if (!email) {
    showErrorMessage('please write an email');
    return;
  }
  if (!password) {
    showErrorMessage('Please provide a password');
    return;
  }

  hideErrorMessage();

  typeof clb ==='function' && clb();;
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
    let email = $('.form-group .email').val();
    let password = $('.form-group .password').val();
    let birthday = $('.form-group .birthday').val();
    let acceptTerms = $('#accept-terms').is(":checked");
    validateSignUpFields(email, password, birthday, acceptTerms, () => {
      doSignUp(email, password, birthday);
    });

  });

  let queryString = window.location.search;
  let queryParameters = queryStringToJSON(queryString);

  if (queryParameters.error === 'under_18') {
    $('#under-18').fadeIn(500);
  } else if (queryParameters.authorization_token && queryParameters.refresh_token) {
    refreshToken(queryParameters.refresh_token, (data) => {
      setAuthToken(data.authorization_token);
      getUserData(data.id, function() {
        redirectToPlayPage();
      });
    });
  }

});
