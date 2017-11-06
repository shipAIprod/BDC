var polyFillInitialized = false;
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
    return cb(true);
  }
  $.ajax({
    url: refreshTokenLink + refreshToken,
    type: 'GET',
    success: function(data) {
      cb(null, data);
    },
    error: function(err) {
      cb(true);
    }
  });
}

function getUserName(userId, authType, callback) {
  var token = localStorage.getItem('authorization_token'),
      path = '';

  if (!token || !voterInfoLink || !accountName || !authType || ['email', 'facebook'].indexOf(authType) === -1) {
    return callback(true);
  }
  if(authType === 'email') {
    path = 'e/';
  } else  {
    path = 's/';
  }
  $.ajax({
    url: voterInfoLink + path + userId,
    type: 'GET',
    headers: {
      'Authorization': token
    },
    data: {accountName: accountName},
    success: function(data) {
      if(data && (data.errorMessage || !data.name)) {
        return callback(true);
      }
      localStorage.setItem('voterName', data.name);
      callback(null);
    },
    error: function(err) {
      callback(true);
    }
  });
}

function saveAndRedirect(data, authType) {
  localStorage.setItem('userId', data.id);
  localStorage.setItem('authorization_token', data.authorization_token);
  localStorage.setItem('authType', authType);
  updateSkippedAccounts(false);
  getUserName(data.id, authType, function(err) {
    if (err) hideLoader();
    redirectToPlayPage();
  });
}

function redirectToPlayPage() {
  window.location.href = window.location.origin + window.location.pathname.replace('login', '');
}

function doSignIn(data) {
  showLoader();
  $.ajax({
    url: voterSignIn,
    type: 'POST',
    data: {
      email: data.email,
      password: data.password
    },
    success: function(data) {
      if (data && data.errorMessage) {
        return showErrorMessage(data.errorMessage);
      }
      saveAndRedirect(data, 'email');
    },
    error: function(err) {
      showErrorMessage('There was an error when trying to sign you up, please try again.');
    }
  });
}

function doSignUp(data) {
  showLoader();
  $.ajax({
    url: voterSignUp,
    type: 'POST',
    data: {
      email: data.email,
      password: data.password,
      birthday: data.birthday,
      name: data.name
    },
    success: function(data) {
      if (data && data.errorMessage) {
        return showErrorMessage(data.errorMessage);
      }
      saveAndRedirect(data, 'email');
    },
    error: function(err) {
      showErrorMessage('There was an error when trying to sign you up, please try again.');
    }
  });
}

function showErrorMessage(message) {
  if(!message.length) return;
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

function updateSkippedAccounts(add) {
  add = typeof add !== 'undefined' ? add : true;
  var skippedAccounts = JSON.parse(localStorage.getItem('skipped_registration')) || [];

  if (add) {
    skippedAccounts.indexOf(accountName) === -1 && skippedAccounts.push(accountName);
  } else {
    skippedAccounts.indexOf(accountName) !== -1 && skippedAccounts.splice(skippedAccounts.indexOf(accountName), 1);
  }

  localStorage.setItem('skipped_registration', JSON.stringify(skippedAccounts));
}

$(document).ready(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');

  $('.btn-signupwithemail').on('click', function(e) {
    e.preventDefault();

    $('.form-start').fadeOut(250, function() {
      $('.form-email').removeClass('signin').addClass('signup');
      $('.form-email').fadeIn(250);
      if( !polyFillInitialized ) {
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

  $('.form-email :input').keypress(function (e) {
    if(Number(e.which) === 13) {
      $('.form-email button[type="submit"]:visible').click();
      return false;
    }
  });

  $('.btn-skip').on('click', function(e) {
    e.preventDefault();

    hideErrorMessage();
    localStorage.removeItem('authorization_token');
    updateSkippedAccounts();
    redirectToPlayPage();
  });

  $('#signin').on('click', function(e) {
    e.preventDefault();
    var data = {
      email: $('.form-group .email').val(),
      password: $('.form-group .password').val()
    };

    validateForSignIn(data, function(err) {
      !err && doSignIn(data);
    });
  });

  $('#signup').on('click', function(e) {
    e.preventDefault();
    var data = {
      email: $('.form-group .email').val(),
      password: $('.form-group .password').val(),
      birthday: $('.form-group .birthday').val(),
      acceptTerms: $('#accept-terms').is(":checked"),
      name: $('.form-group .full-name').val()
    };

    validateSignUpFields(data, function(err) {
      !err && doSignUp(data);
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

  function openUrlInNewTab(url) {
    var win = window.open(url, '_blank');
    win.focus();
  }

  let queryString = window.location.search;
  let queryParameters = queryStringToJSON(queryString);

  if (queryParameters.error === 'under_18') {
    $('#under-18').fadeIn(500);
  } else if (queryParameters.authorization_token && queryParameters.refresh_token) {
    showLoader();
    refreshToken(queryParameters.refresh_token, function(err, data) {
      if (err || !data) {
        return hideLoader();
      }
      saveAndRedirect(data, 'facebook');
    });
  }
});
