var gamification = (function($, gamificationData) {
  'use strict';
  var links = gamificationData.links;
  var settings = gamificationData.settings;
  var accountName = gamificationData.accountName;
  var dynamicLink = gamificationData.dynamicLink;

  /*
  @todo: Use SecureRequest instead of $.ajax
  */

  function initialize() {
    setupListeners();
    checkForValidSession();
    getUserVoteLink();
  }

  function setupListeners() {
    $(document).ajaxError(function(event, request, settings) {
      if (request.status === 401) {
        logout();
      }
    });
  }

  function checkForValidSession() {
    var token = GameToken.get();
    var skippedAccounts = localStorage.getItem('skipped_registration');
    try {
      skippedAccounts = JSON.parse(skippedAccounts) || [];
    } catch (e) {
      skippedAccounts = [];
    }

    if (skippedAccounts.indexOf(accountName) === -1) {
      if (!token) {
        return logout();
      }
      // Check token validity
      getVoterInfo(function() {
        //
      });
    }
  }

  function refreshToken(refreshToken, cb) {
    if (!links.refreshTokenLink) {
      return cb(true);
    }
    $.ajax({
      url: links.refreshTokenLink + refreshToken,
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

    if (!token || !links.voterInfoLink || !accountName || !authType || ['email', 'facebook'].indexOf(authType) === -1) {
      return callback(true);
    }
    if (authType === 'email') {
      path = 'e/';
    } else {
      path = 's/';
    }
    $.ajax({
      url: links.voterInfoLink + path + userId,
      type: 'GET',
      headers: {
        'Authorization': token
      },
      data: { accountName: accountName },
      success: function(data) {
        if (data && (data.errorMessage || !data.name)) {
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

  function saveUserInfo(data, authType, cb) {
    localStorage.setItem('userId', data.id);
    localStorage.setItem('authorization_token', data.authorization_token);
    localStorage.setItem('authType', authType);
    updateSkippedAccounts(false);
    getUserName(data.id, authType, cb);
  }

  function signIn(data, cb) {
    var response;
    var error;
    showLoader();
    $.ajax({
      url: links.voterSignIn,
      type: 'POST',
      data: {
        email: data.email,
        password: data.password
      }
    })
    .done(function(data) {
      response = data;
    })
    .fail(function(err) {
      error = err;
    })
    .complete(function() {
      cb(error, response);
    });
  }

  function signUp(data, cb) {
    showLoader();
    var response;
    var error;
    $.ajax({
      url: links.voterSignUp,
      type: 'POST',
      data: data
    })
    .done(function(data) {
      response = data;
    })
    .fail(function(err) {
      error = err;
    })
    .complete(function() {
      cb(error, response);
    });
  }

  function forgotPassword(email, cb) {
    var response;
    var error;
    $.ajax({
      url: links.forgotPasswordLink,
      type: 'POST',
      data: {
        email: email,
        endPointName: accountName,
      },
      success: function(data) {
        response = data;
      },
      error: function(err) {
        error = err;
      },
      complete: function() {
        cb(error, response);
      }
    });
  }

  function updateSkippedAccounts(add) {
    add = add || true;
    var skippedAccounts = JSON.parse(localStorage.getItem('skipped_registration')) || [];

    if (add) {
      localStorage.removeItem('authorization_token');
      skippedAccounts.indexOf(accountName) === -1 && skippedAccounts.push(accountName);
    } else {
      skippedAccounts.indexOf(accountName) !== -1 && skippedAccounts.splice(skippedAccounts.indexOf(accountName), 1);
    }

    localStorage.setItem('skipped_registration', JSON.stringify(skippedAccounts));
  }

  function getUserVoteLink() {
    var authType = localStorage.getItem('authType');
    if (!links.userVoteLinkGenerator || !authType) return;
    $.get(links.userVoteLinkGenerator + authType)
    .done(function(data) {
      links.userVoteLink = data.userVoteLink;
    })
    .fail(function(err) {
      //
    });
  }

  function getVoterName() {
    return localStorage.getItem('voterName');
  }

  function userVote(data, cb) {
    var haveCallback = typeof cb === 'function';
    var token = GameToken.get();
    if (!links.userVoteLink || !data || !token) {
      haveCallback && cb();
      return;
    }
    $.ajax({
      url: links.userVoteLink,
      type: 'POST',
      data: JSON.stringify(data),
      headers: {
        'Authorization': token
      },
      success: function(data) {
        console.log('successfuly registered', data);
      },
      error: function(error) {
        console.log('error', error, error.status);
      },
      complete: function() {
        haveCallback && cb();
      }
    });
  }

  function getVoterVotes(pollId, cb) {
    var userId = localStorage.getItem('userId'),
      authType = localStorage.getItem('authType'),
      token = GameToken.get();
    if (!userId || !authType || ['email', 'facebook'].indexOf(authType) === -1 || !token || !links.voterInfoLink || !pollId) return cb(true);
    if (authType === 'email') {
      path = 'e/';
    } else {
      path = 's/';
    }
    $.ajax({
      url: links.voterInfoLink + path + userId + '/votes',
      type: 'GET',
      data: { pollId: pollId },
      headers: {
        'Authorization': token
      },
      success: function(data) {
        cb(null, data);
      },
      error: function(err) {
        cb(err);
      }
    });
  }

  function getVoterInfo(cb) {
    var userId = localStorage.getItem('userId'),
      authType = localStorage.getItem('authType'),
      token = GameToken.get();
    if (!userId || !authType || ['email', 'facebook'].indexOf(authType) === -1 || !token || !links.voterInfoLink || !accountName) return cb(true);
    if (authType === 'email') {
      path = 'e/';
    } else {
      path = 's/';
    }
    $.ajax({
      url: links.voterInfoLink + path + userId,
      type: 'GET',
      data: { accountName: accountName },
      headers: {
        'Authorization': token
      },
      success: function(data) {
        cb(null, data);
      },
      error: function(err) {
        cb(err);
      }
    });
  }

  function getRankings(cb) {
    if (!rankingsL) return cb(true);
    $.get(rankingsL)
      .done(function(rankings) {
        cb(null, rankings);
      })
      .fail(function(err) {
        cb(err);
      });
  }

  function hasRankingsLink() {
    return links.rankingsLink.length > 0;
  }

  function getFBSignInLink() {
    return links.facebookSignInLink;
  }

  function getPlayLink() {
    return links.dynamicLink;
  }

  function getForgotPasswordTemplateLink() {
    return links.forgotPasswordTemplate;
  }

  function logout() {
    localStorage.removeItem('authorization_token');
    localStorage.removeItem('authType');
    localStorage.removeItem('userId');
    localStorage.removeItem('voterName');
    window.location.href = links.loginLink;
  }

  return {
    init: initialize,
    signIn: signIn,
    signUp: signUp,
    forgotPassword: forgotPassword,
    refreshToken: refreshToken,
    saveUserInfo: saveUserInfo,
    voterName: getVoterName,
    userVote: userVote,
    getVotes: getVoterVotes,
    hasRankingsLink: hasRankingsLink,
    getPlayLink: getPlayLink,
    getFBSignInLink: getFBSignInLink,
    getForgotPasswordTemplateLink: getForgotPasswordTemplateLink,
    getRankings: getRankings,
    getVoterInfo: getVoterInfo,
  };
})(jQuery, gamificationData);
