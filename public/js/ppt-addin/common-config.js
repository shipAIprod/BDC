var Config = function (urls, request) {
  'use strict';

  var token = localStorage.getItem('token');
  var currentTab = 'optionedPoll';
  var pollId = localStorage.getItem('currentPollId');

  function resetPoll(pollId, cb) {
    request.put({
      url: urls.resetPoll,
      data: {
        pollId: pollId
      },
    }, cb);
  }

  function initializeActionHandlers() {
    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
    });

    $('.poll-tab').on('click', function (e) {
      currentTab = 'optionedPoll';
    });

    $('.open-ended-tab').on('click', function (e) {
      currentTab = 'qaPoll';
    });

    $('.word-cloud-tab').on('click', function (e) {
      currentTab = 'wcPoll';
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
