var Authentication = function ($, storage, urlParam) {
'use strict';

  var officeAuthHelper = null;
  var loggingOut = false;
  var isAuthPage = false;
  var officeReady = false;
  var callbacks = {
    onLogin: null,
    onLogout: null
  };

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
      success: function (data) {
        if(data && data.token) {
          storage.set('token', data.token);
          setUserParams(data.user);
        }
        cb(null, data);
      },
      error: function (err, message) {
        cb(err, null);
      },
    });
  }

  function setUserParams(userInfo) {
    storage.set('name', userInfo.name || 'User');
    storage.set('logo', userInfo.logo || '');
    storage.remove('signOut');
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
        cb(null, response);
      },
      error: function(err) {
        cb(err);
      }
    });
  }

  function setAuthorizationParameters(provider, type, origin) {
    storage.set('provider', provider);
    storage.set('type', type);
    storage.set('origin', origin);
  }

  function emailSignUp() {
    setAuthorizationParameters('self', 'signup', 'ppt');
  }

  function emailSignIn(userInfo) {
    setUserParams(userInfo);
  }

  function facebookAuth(newUser) {
    newUser = newUser || false;
    setAuthorizationParameters('facebook', newUser ? 'signup' : 'signin', 'ppt');
    if(officeReady) {
      officeAuthHelper
      .authenticate('ExciteM_Facebook', true)
      .then(function (token) {})
      .catch(function(err) {});
    }
  }

  function googleAuth(newUser) {
    newUser = newUser || false;
    setAuthorizationParameters('google', newUser ? 'signup' : 'signin', 'ppt');
    if(officeReady) {
      officeAuthHelper
      .authenticate('ExciteM_Google', true)
      .then(function (token) {})
      .catch(function(err) {});
    }
  }

  function logout() {
    if(loggingOut) return;
    loggingOut = true;
    _cacheClear();
    storage.set('signOut', 1);
    if(typeof callbacks.onLogout === 'function') {
      callbacks.onLogout();
    }
  }

  function _cacheClear() {
    storage.remove('token');
    storage.remove('currentPollId');
    storage.remove('name');
    storage.remove('logo');
  }

  function listenFor401() {
    $(document).ajaxComplete(function(ev, xhr, details) {
      if(xhr.status === 401 && (details.url.indexOf('/') === 0 || details.url.indexOf(window.location.host) !== -1)) {
        console.log('listenFor401 logout');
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

  function reRoute() {
    checkAuthorization(function(err, data) {
      if(err) {
        return setTimeout(function() {
          reRoute();
        }, 3000);
      }
      setUserParams(data);
      if(typeof callbacks.onLogin === 'function') {
        callbacks.onLogin(data);
      }
    });
  }

  function checkForGlobalSignout() {
    setInterval(function() {
      console.log('checkForGlobalSignout', storage.get('signOut'));
      if(storage.get('signOut')) {
        logout();
      }
    }, 3000);
  }

  function setupSocialAuth() {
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
  }

  function checkForSocialErrors() {
    var socialAuthError = urlParam('error');
    if(socialAuthError && +socialAuthError !== 0) {
      storage.set('socialAuthError', socialAuthError);
    }
  }

  function initialize (options) {
    if(options.pageType === 'auth') {
      isAuthPage = true;
    }
    if(options.onLogin) {
      callbacks.onLogin = options.onLogin;
    }
    if(options.onLogout) {
      callbacks.onLogout = options.onLogout;
    }
    if(options.officeReady) {
      officeReady = options.officeReady;
    }

    if(!isAuthPage) {
      listenFor401();
      checkForGlobalSignout();
    } else {
      reRoute();
    }

    Office.onReady(function(info) {
      checkForSocialErrors();
      try {
        var isAuthDialog = OfficeHelpers.Authenticator.isAuthDialog();
        if (isAuthDialog) {
          setTimeout(function() {
            window.close();
          }, 2000);
          return;
        }
      } catch(e) {
        window.close();
      }

      setupSocialAuth();
    });
  }

  return {
    init: initialize,
    login: performLogin,
    logout: logout,
    _cacheClear: _cacheClear, // TODO: Testing only, remove
    facebookAuth: facebookAuth,
    googleAuth: googleAuth,
    emailSignUp: emailSignUp,
    emailSignIn: emailSignIn,
    sendPasswordResetEmail: sendPasswordResetEmail
  };
}(jQuery, BrowserStorage, getParameterByName);
