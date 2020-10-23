(function($, getParameterByName, initPollId, accountName, viewType, uiSelectors, PollS, stayTunedV, PollUI, FeedbackUI) {
  'use strict';
  var initPollSetup = false;

  function detectMissedEvents() {
    accountName && PollS.getActivePollByAccountName(accountName, function(err, activePoll) {
      if (!err && ((activePoll && !PollS.active() && activePoll.WEB) || (!activePoll && PollS.active()))) {
        onPollNew();
      }
    });
  }

  function initialize() {
    BrowserStorage.subscribe('pollSettings', function(data) {
      if (data) {
        initPollId = data.pollInfo.id;
        demoData = data.pollInfo;
      }
      var filters = [initPollId];
      $('input[type="checkbox"].switch').checkbox({
        toggle: true
      });

      initAnimation();
      setupListeners();
      accountName && filters.push(accountName);

      PollS.init(filters);
      PollS.register([
        {
          name: 'newActive',
          callback: onPollNew
        }
      ]);
      stayTunedV.init();
      PollUI.init();
      FeedbackUI.init();
      setTimeout(function() {
        detectMissedEvents();
      }, 2500);
    });
    pollSettingsLink && PollSettings.init();
  }

  function initAnimation() {
    setTimeout(function() {
      $(uiSelectors.feedbackInput).focus();
    }, 500);

    $(uiSelectors.onAnimation).each(function() {
      var self = this;
      var counter = 0;

      setTimeout(function() {
        $(self).addClass('in');

        setTimeout(function() {
          $(self).addClass('stop');
        }, 300);

      }, 80 * counter++);
    });
  }

  function setupListeners() {
    var isEmbed = getParameterByName('e');
    if(isEmbed) {
      $('body').addClass('embed-version');
    }
    $('form').on('submit', function(e) {
      e.preventDefault();
    });
  }

  function onPollNew() {
    if(['nextPoll', 'leaderboard', 'CTA', 'dynamic'].indexOf(viewType) !== -1 && initPollSetup) {
      location.reload();
    }
    initPollSetup = true;
  }

  initialize();

})(jQuery, getParameterByName, initPollId, accountName, viewType, UIElements, PollStore, StayTunedView, PollUI, FeedbackUI);
