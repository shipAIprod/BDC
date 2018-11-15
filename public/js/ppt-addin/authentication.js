var Authentication = function ($, UiNotification, addIn, storage) {
  'use strict';
  var officeAuthHelper;
  var loggingOut = false;

  function performLogin(email, password, cb) {
    var error;
    var response;
    $.ajax({
      method: 'POST',
      url: urls.auth,
      data: JSON.stringify({
        email: email,
        password: password,
      }),
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      success: function (response) {
        cb(null, response);
      },
      error: function (err, message) {
        UiNotification.new('Incorrect email/password', {
          type: 'error',
          timeout: true,
        });
        cb(err, null);
      },
    });
  }

  function checkAuthorization(cb) {
    var token = storage.get('token');
    $.ajax({
      url: urls.authCheck,
      type: 'GET',
      contentType: 'application/json',
      headers: {
        "Authorization": 'bearer ' + token
      },
      success: function(response) {
        storage.set('name', response.name || 'User');
        storage.set('logo', response.logo || '');
        cb(true);
      },
      error: function(err) {
        cb(false);
      }
    });
  }

  function setAuthorizationParameters(provider, type, origin) {
    storage.set('provider', provider);
    storage.set('type', type);
    storage.set('origin', origin);
  }

  function initializeActionHandlers() {
    $('#fb-button').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('facebook', 'signin', 'ppt');
      officeAuthHelper
      .authenticate('ExciteM_Facebook', true)
      .then(function (token) {
        $.post(urls.log, {message: JSON.stringify(token)});
      })
      .catch(function(err) {
        $.post(urls.log, {message: JSON.stringify(err)});
      });
    });

    $('.btn-google').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('google', 'signin', 'ppt');
      officeAuthHelper
      .authenticate('ExciteM_Google', true)
      .then(function (token) {
        $.post(urls.log, {message: JSON.stringify(token)});
      })
      .catch(function(err) {
        $.post(urls.log, {message: JSON.stringify(err)});
      });
    });

    $('#login-form').submit(function (e) {
      e.preventDefault();
      var email = $(this).find('[name=email]').val();
      var password = $(this).find('[name=password]').val();
      performLogin(email, password, function (err, data) {
        if (!err && data && data.token) {
          storage.set('token', data.token);
          storage.set('name', data.user.name || 'User');
          storage.set('logo', data.user.logo || '');
          reRoute();
        }
      });
    });

    $('#signup').on('click', function (e) {
      e.preventDefault();
      setAuthorizationParameters('self', 'signup', 'ppt');
      addIn.next(urls.signup);
    });

    $('.reset-password-link').on('click', function(e) {
      e.preventDefault();
      if(!$('.forgot-password-email').val() || !$('.forgot-password-email')[0].checkValidity()) {
        return UiNotification.new('Please check your email and try again', {
          type: 'error',
          timeout: true,
        });
      }
      sendPasswordResetEmail($('.forgot-password-email').val(), function(err, response) {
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
  }

  function logout() {
    if(loggingOut) return;
    loggingOut = true;
    if(window.location.href.indexOf(urls.authorizationPage) !== -1) return;
    storage.remove('token');
    storage.remove('currentPollId');
    storage.remove('name');
    storage.remove('logo');
    storage.set('signOut', 1);
    addIn.next(urls.authorizationPage);
  }

  function listenFor401() {
    $(document).ajaxComplete(function(ev, xhr, details) {
      if(xhr.status === 401 && (details.url.indexOf('/') === 0 || details.url.indexOf(window.location.host) !== -1)) {
        logout();
      }
    });
  }

  function sendPasswordResetEmail(email, cb) {
    $.ajax({
      method: 'POST',
      url: urls.forgotPassword,
      data: JSON.stringify({
        email: email,
      }),
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      success: function (response) {
        cb(null, response);
      },
      error: function (err, message) {
        cb(err, null);
      },
    });
  }

  function reRoute(lightInit) {
    checkAuthorization(function(authorized) {
      if(!authorized || lightInit) return;
      var pollId = storage.get('currentPollId', true); // TODO: What happens if a different user signs in? We still have the old data here
      storage.remove('signOut');
      if(pollId) {
        addIn.next(urls.presentation + '?id=' + pollId);
      } else {
        addIn.next(urls.mainPage);
      }
    });
    if(!lightInit) {
      setTimeout(function() {
        reRoute(lightInit);
      }, 3000);
    } else {
      checkForGlobalSignout();
    }
  }

  function checkForGlobalSignout() {
    var signOutFlag;
    setInterval(function() {
      signOutFlag = storage.get('signOut');
      if(signOutFlag) {
        logout();
      }
    }, 3000);
  }

  function initialize (lightInit) {
    lightInit = lightInit || false;
    listenFor401();
    reRoute(lightInit);
    !lightInit && initializeActionHandlers();
    Office.onReady(function(info) {
      var isAuthDialog = OfficeHelpers.Authenticator.isAuthDialog();
      $.post(urls.log, {
        message: JSON.stringify({
          url: window.location.href,
          isAuthDialog: isAuthDialog
        })
      });
      if (isAuthDialog) return;
      officeAuthHelper = new OfficeHelpers.Authenticator();
      officeAuthHelper.endpoints.add('ExciteM_Facebook', {
        baseUrl: urls.authBase,
        authorizeUrl: urls.authFacebook,
        redirectUrl: urls.authFacebookCb,
      });
      officeAuthHelper.endpoints.add('ExciteM_Google', {
        baseUrl: urls.authBase,
        authorizeUrl: urls.authGoogle,
        redirectUrl: urls.authGoogleCb,
      });
    });
  }

  return {
    init: initialize,
    logout: logout,
  };
}(jQuery, UiNotification, AddIn, BrowserStorage);
