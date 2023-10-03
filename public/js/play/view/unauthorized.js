var unauthorized = (function($, viewType, PollS) {
  'use strict';

  var unauthorizedIframeId = '#unauthorized-iframe';

  function initialize() {
    showStayTunedScreen();
  }

  function onPollNew() {
    showStayTunedScreen();
  }

  function showBody() {
    $('body').removeClass('hidden');
    $('body').show();
  }

  function showStayTunedScreen() {
    if (PollS.getOnPollClosing() === 'hide') {
      return $('body').hide();
    }
    var unauthorizedFrame = $('<iframe>', {
      id: 'unauthorized-iframe',
      frameborder: 0,
      scrolling: 'no',
      class: 'stay-tuned__iframe'
    });

    $('body').append(unauthorizedFrame);

    var unauthorizedTemplateUrl = apiPath + 'play/unauthorized-template/' + PollS.getStayTunedTemplate();
    $(unauthorizedIframeId).attr('src', unauthorizedTemplateUrl);

    $(unauthorizedIframeId).on('load', function() {
      showBody();
    });
  }

  return {
    init: initialize
  };
})(jQuery, viewType, PollStore);