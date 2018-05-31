var gamification = (function($, rankingsL, Poll) {
  'use strict';
  // get user info
  // get user points
  // logout
  // check for session
  // get past votes for current poll
  function initialize() {
    setupListeners();
    checkForValidSession();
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
    } catch(e) {
      skippedAccounts = [];
    }

    if (skippedAccounts.indexOf(accountName) === -1) {
      !token && logout();
      // Check token validity
      getVoterInfo(function() {
        //
      });
    }
  }

  function getVoterName() {
    return localStorage.getItem('voterName');
  }

  function getVoterInfo(cb) {
    var userId = localStorage.getItem('userId'),
        authType = localStorage.getItem('authType'),
        token = GameToken.get();
    if(!userId || !authType || ['email', 'facebook'].indexOf(authType) === -1 || !token || !voterInfoLink || !accountName) return cb(true);
    if(authType === 'email') {
      path = 'e/';
    } else {
      path = 's/';
    }
    $.ajax({
      url: voterInfoLink + path + userId,
      type: 'GET',
      data: {accountName: accountName},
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
    if(!rankingsL) return cb(true);
    $.get(rankingsL)
    .done(function(rankings) {
      cb(null, rankings);
    })
    .fail(function(err) {
      cb(err);
    });
  }

  function hasRankingsLink() {
    return rankingsL.length > 0;
  }

  function logout() {
    localStorage.removeItem('authorization_token');
    localStorage.removeItem('authType');
    localStorage.removeItem('userId');
    localStorage.removeItem('voterName');
    window.location.href = Poll.getActiveLink() + '/login';
  }

  return {
    init: initialize,
    voterName: getVoterName,
    hasRankingsLink: hasRankingsLink,
    getRankings: getRankings,
    getVoterInfo: getVoterInfo,
  };
})(jQuery, rankingsLink, Poll);