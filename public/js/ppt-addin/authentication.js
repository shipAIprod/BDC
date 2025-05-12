var Authentication = function($, storage, urlParam) {
  'use strict';

  var loggingOut = false;
  var isAuthPage = false;
  var officeReady = false;
  var PPTId = null;
  var PPTSecret = null;
  var authWindow = null;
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
      success: function(data) {
        if (data && data.token) {
          storage.set('token', data.token);
          setUserParams(data.user);
        }
        cb(null, data);
      },
      error: function(err, message) {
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

  function emailAuth(type) {
    setAuthorizationParameters('self', type, 'ppt');
  }

  function emailSignIn(userInfo) {
    setUserParams(userInfo);
  }

  function facebookAuth(newUser) {
    newUser = newUser || false;
    var newUserParam = newUser ? 1 : 0;
    setAuthorizationParameters('facebook', newUser ? 'signup' : 'signin', 'ppt');
    authWindow = window.open(urls.authFacebookInit + '?wId=' + PPTId + '&nU=' + newUserParam);
  }

  function googleAuth(newUser) {
    newUser = newUser || false;
    var newUserParam = newUser ? 1 : 0;
    setAuthorizationParameters('google', newUser ? 'signup' : 'signin', 'ppt');
    authWindow = window.open(urls.authGoogleInit + '?wId=' + PPTId + '&nU=' + newUserParam);
  }

  function microsoftAuth(newUser) {
    newUser = newUser || false;
    var newUserParam = newUser ? 1 : 0;
    setAuthorizationParameters('microsoft', newUser ? 'signup' : 'signin', 'ppt');
    authWindow = window.open(urls.authMicrosoftInit + '?wId=' + PPTId + '&nU=' + newUserParam);
  }

  function logout() {
    if (loggingOut) return;
    loggingOut = true;
    _cacheClear();
    storage.set('signOut', 1);
    if (typeof callbacks.onLogout === 'function') {
      callbacks.onLogout();
    }
  }

  function _cacheClear() {
    storage.remove('token');
    storage.remove('currentPollId');
    storage.remove('name');
    storage.remove('logo');
    storage.remove('origin');
  }

  function listenFor401() {
    $(document).ajaxComplete(function(ev, xhr, details) {
      if (xhr.status === 401 && (details.url.indexOf('/') === 0 || details.url.indexOf(window.location.host) !== -1)) {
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
      contentType: 'application/json; charset=utf-8',
      success: function(response) {
        cb(null, response);
      },
      error: function(err, message) {
        cb(err);
      },
      dataFilter: function(data, type) {
        return data || "{}";
      }
    });
  }

  function awaitSocialAuth() {
    $.ajax({
      method: 'GET',
      url: urls.socialToken,
      data: {
        id: PPTId,
        secret: PPTSecret
      },
      success: function(data) {
        if (data.token || data.error) {
          authWindow && authWindow.close();
        }
        if (data.token) {
          storage.set('token', data.token);
          attemptLogin();
        } else {
          data.error && reportSocialAuthError(data.error);
          setTimeout(awaitSocialAuth, 2500);
        }
      },
      error: function(err, message) {
        if (err.status === 401) {
          createAuthId();
        }
        setTimeout(awaitSocialAuth, 2500);
      }
    });
  }

  function attemptLogin(errCb) {
    checkAuthorization(function(err, data) {
      if (err) {
        return errCb && errCb(err);
      }
      setUserParams(data);
      if (typeof callbacks.onLogin === 'function') {
        callbacks.onLogin(data);
      }
    });
  }

  function perpetualLogin() {
    attemptLogin(function(err) {
      setTimeout(perpetualLogin, 2500);
    });
  }

  function checkForGlobalSignout() {
    setInterval(function() {
      if (storage.get('signOut')) {
        logout();
      }
    }, 3000);
  }

  function reportSocialAuthError(errorMessage) {
    storage.set('socialAuthError', errorMessage);
  }

  function createAuthId() {
    $.ajax({
      method: 'POST',
      url: urls.socialToken,
      success: function(response) {
        PPTId = response.id;
        PPTSecret = response.secret;
      },
      error: function(err, message) {
        console.log('Failed to create auth id', err);
      },
    });
  }

  function initialize(options) {
    if (options.pageType === 'auth') {
      isAuthPage = true;
    }
    if (options.onLogin) {
      callbacks.onLogin = options.onLogin;
    }
    if (options.onLogout) {
      callbacks.onLogout = options.onLogout;
    }
    if (options.officeReady) {
      officeReady = options.officeReady;
    }

    if (!isAuthPage) {
      listenFor401();
      checkForGlobalSignout();
    } else {
      createAuthId();
      awaitSocialAuth();
      perpetualLogin();
    }
  }

  return {
    init: initialize,
    login: performLogin,
    logout: logout,
    _cacheClear: _cacheClear, // TODO: Testing only, remove
    facebookAuth: facebookAuth,
    googleAuth: googleAuth,
    microsoftAuth: microsoftAuth,
    emailAuth: emailAuth,
    emailSignIn: emailSignIn,
    sendPasswordResetEmail: sendPasswordResetEmail,
    checkAuthorization: checkAuthorization
  };
}(jQuery, BrowserStorage, getParameterByName);
