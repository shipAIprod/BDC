var StayTunedView = (function($, viewType, PollS) {
  'use strict';

  function initialize() {
    var stayTunedText = $('.templates .no-active-poll').text() || "Please Stay Tuned ...";
    $('body').append(
      $('<div class="noActivePoll default"><span class="stayTuned">' + stayTunedText + '</span></div>')
    );
    PollS.register([
      {
        name: 'newActive',
        callback: onPollNew
      },
      {
        name: 'change',
        callback: onPollNew
      },
    ]);
  }

  function onPollNew() {
    if(['nextPoll', 'leaderboard', 'CTA', 'dynamic'].indexOf(viewType) !== -1) {
      if(PollS.active()) {
        hideStayTunedScreen();
      } else {
        showStayTunedScreen();
      }
    }
  }

  function showStayTunedScreen() {
    $('.noActivePoll').animate({ 'bottom': '0%' }, 500, 'easeOutBounce');
  }

  function hideStayTunedScreen() {
    $('.noActivePoll').animate({ 'bottom': '120%' }, 500, 'easeInBack');
  }

  return {
    init: initialize
  };
})(jQuery, viewType, PollStore);