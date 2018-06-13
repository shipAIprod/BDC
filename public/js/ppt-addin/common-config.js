var Config = function () {
  'use strict';

  var token = localStorage.getItem('token');
  var currentTab = 'poll';

  function resetPoll() {
    $.ajax({
      method: 'PUT',
      url: urls.resetPoll,
      headers: { Authorization: 'Bearer ' + token },
      data: { pollId: pollId },
      success: function (data) {
        console.log(data);
      },
      error: function (err) {
        console.log(err);
      },
    });
  }

  function initializeActoinHandlers() {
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
      resetPoll();
      $('.confirmation').removeClass('confirmation--visible');
    });

    $('a[aria-controls=poll]').on('click', function (e) {
      currentTab = 'poll';
    });

    $('a[aria-controls=other]').on('click', function (e) {
      currentTab = 'other';
    });
  }

  function getCurrentTab() {
      return currentTab;
  }

  function initialize() {
    if (token) {
      initializeActoinHandlers();
    } else {
      location.href = urls.authorizationPage;
    }
  }

  return {
    init: initialize,
    currentSetting: getCurrentTab,
  };
}();
