var Config = function (urls, request) {
  'use strict';

  var token = localStorage.getItem('token');
  var currentTab = 'optionPoll';
  var pollId = localStorage.getItem('currentPollId');

  function resetPoll(pollId, cb) {
    request.put({
      url: urls.resetPoll,
      data: { pollId: pollId },
    }, cb);
  }

  function initializeActionHandlers() {

    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
    });

    $('.poll-tab').on('click', function (e) {
      currentTab = 'optionPoll';
    });

    $('.other-tab').on('click', function (e) {
      currentTab = 'feedbackPoll';
    });
  }

  function getCurrentTab() {
    return currentTab;
  }

  function initialize() {
    initializeActionHandlers();
  }

  return {
    init: initialize,
    currentTab: getCurrentTab,
    resetPoll: resetPoll,
  };
}(urls, SecureRequest);
