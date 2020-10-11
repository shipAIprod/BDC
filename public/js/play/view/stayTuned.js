var StayTunedView = (function($, viewType, PollS) {
  'use strict';

  var stayTunedIframeId = '#stay-tuned-iframe';

  function initialize() {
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
    if (['nextPoll', 'leaderboard', 'CTA', 'dynamic'].indexOf(viewType) !== -1) {
      if (PollS.active()) {
        hideStayTunedScreen();
      } else {
        showStayTunedScreen();
      }
    } else {
      hideStayTunedScreen();
    }
  }

  function showBody() {
    $('body').removeClass('hidden');
    $('body').show();
  }

  function showStayTunedScreen() {
    if (PollS.getOnPollClosing() === 'hide') {
      return $('body').hide();
    }
    var stayTunedFrame = $('<iframe>', {
      id: 'stay-tuned-iframe',
      frameborder: 0,
      scrolling: 'no',
      class: 'stay-tuned__iframe'
    });

    $('body').append(stayTunedFrame);

    var stayTunedTemplateUrl = apiPath + 'play/stay-tuned-template/' + PollS.getStayTunedTemplate();
    $(stayTunedIframeId).attr('src', stayTunedTemplateUrl);

    $(stayTunedIframeId).on('load', function() {
      showBody();
    });
  }

  function hideStayTunedScreen() {
    $(stayTunedIframeId).remove();
    showBody();
  }

  return {
    init: initialize
  };
})(jQuery, viewType, PollStore);