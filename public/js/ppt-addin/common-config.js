var Config = function (pollId, urls) {
  'use strict';

  var token = localStorage.getItem('token');
  var currentTab = 'poll';

  function resetPoll(pollId, cb) {
    $.ajax({
      method: 'PUT',
      url: urls.resetPoll,
      headers: { Authorization: 'Bearer ' + token },
      data: { pollId: pollId },
      success: function (data) {
        cb();
      },
      error: function (err) {
        cb();
      },
    });
  }

  function initializeActionHandlers() {
    $('.btn-back').on('click', function (e) {
      e.preventDefault();
      location.href = urls.pollsPage;
    });

    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
    });

    $('.btn-primary').on('click', function (e) {
      e.preventDefault();
      resetPoll(pollId, function () {
        $('.confirmation').removeClass('confirmation--visible');
      });
    });

    $('.poll-tab').on('click', function (e) {
      currentTab = 'poll';
    });

    $('.other-tab').on('click', function (e) {
      currentTab = 'other';
    });
  }

  function getCurrentTab() {
    return currentTab;
  }

  function initialize() {
    if (token) {
      initializeActionHandlers();
    } else {
      location.href = urls.authorizationPage;
    }
  }

  return {
    init: initialize,
    currentTab: getCurrentTab,
    resetPoll: resetPoll,
  };
}(pollId, urls);
