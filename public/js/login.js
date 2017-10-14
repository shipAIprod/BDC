function queryStringToJSON(queryString) {
  if (queryString.indexOf('?') > -1){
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

function refreshToken(authToken, refreshToken, cb) {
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

function setAuthToken(authToken) {
  localStorage.setItem('authorization_token', authToken);
}

function redirectToPlayPage() {
  window.location.href = window.location.origin + window.location.pathname.replace('login', '');
}

$(document).ready(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');

  $('.btn-signupwithemail').on('click', function(e) {
    e.preventDefault();

    $('.form-start').fadeOut(250, function() {
      $('.form-email').fadeIn(250);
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
    redirectToPlayPage();
    localStorage.removeItem('authorization_token');
  });


  let queryString = window.location.search;
  let queryParameters = queryStringToJSON(queryString);

  if (queryParameters.error === 'under_18') {
    $('#under-18').fadeIn(500);
  } else if (queryParameters.authorization_token && queryParameters.refresh_token) {
    refreshToken(queryParameters.authorization_token, queryParameters.refresh_token, (data) => {
      setAuthToken(data.authorization_token);
      redirectToPlayPage();
    });
  }

});

