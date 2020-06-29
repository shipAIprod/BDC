var StayTunedView = (function($, viewType, PollS) {
  'use strict';

  function initialize() {
    var stayTunedFrame = $('<iframe>', {
      id: 'stay-tuned-iframe',
      frameborder: 0,
      scrolling: 'no',
      class: 'stay-tuned__iframe'
    });

    $('body').append(stayTunedFrame);
  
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
      var stayTunedTemplateUrl = apiPath + 'play/stay-tuned-template/' + PollS.getStayTunedTemplate();
      $('#stay-tuned-iframe').attr('src', stayTunedTemplateUrl);

      if(PollS.active()) {
        hideStayTunedScreen();
      } else {
        showStayTunedScreen();
      }
    }
  }

  function showStayTunedScreen() {
    var stayTunedFrame = $('<iframe>', {
      id: 'stay-tuned-iframe',
      frameborder: 0,
      scrolling: 'no',
      class: 'stay-tuned__iframe'
    });

    $('body').append(stayTunedFrame);

    var stayTunedTemplateUrl = apiPath + 'play/stay-tuned-template/' + PollS.getStayTunedTemplate();
    $('#stay-tuned-iframe').attr('src', stayTunedTemplateUrl);
  }

  function hideStayTunedScreen() {
    $('#stay-tuned-iframe').remove();
  }

  return {
    init: initialize
  };
})(jQuery, viewType, PollStore);