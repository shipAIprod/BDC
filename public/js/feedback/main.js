(function($, getParameterByName, initPollId, accountName, viewType, uiSelectors, PollS, stayTunedV, PollUI, FeedbackUI) {
  'use strict';
  var initPollSetup = false;
  var activePollRequestCount = 0;

  function detectMissedEvents() {
    accountName && PollS.getActivePollByAccountName(accountName, function(err, activePoll) {
      ++activePollRequestCount;
      if (!err && ((activePoll && !PollS.active() && activePoll.WEB) || (!activePoll && PollS.active()))) {
        onPollNew();
      } else {
        if (activePollRequestCount >= 10) return;
        return setTimeout(function() {
          detectMissedEvents();
        }, 500);
      }
    });
  }

  function initCaptcha() {
    if (captchaEnabled) {
      var captchaScript = document.createElement('script');
      captchaScript.setAttribute('src','https://www.google.com/recaptcha/api.js?render=' + recaptchaKey);
      document.body.appendChild(captchaScript);
    }
  }

  function initialize() {
    BrowserStorage.subscribe('pollSettings', function(data) {
      if (data) {
        audienceQaLink = data.audienceQaLink;
        audienceQaEnabled = data.audienceQaEnabled;
      }
      if ((data || {}).pollInfo) {
        initPollId = data.pollInfo.id;
        demoData = data.pollInfo;
        isFreeAccount = data.isFreeAccount;
      }
      var filters = [initPollId];
      $('input[type="checkbox"].switch').checkbox({
        toggle: true
      });
      initCaptcha();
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
      detectMissedEvents();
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
    var layout = getParameterByName('l') || 'v';
    if (isEmbed) {
      $('body').addClass('embed-version');
      if (layout === 'h') {
        $('body').addClass('embed-horizontal');
      }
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
