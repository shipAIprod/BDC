var PollUI = (function($, PollS, uiSelectors) {
  'use strict';

  function initialize() {
    PollS.register([{
      name: 'change',
      callback: onPollUpdate
    },
    {
      name: 'newActive',
      callback: onPollUpdate
    }]);
  }

  function onPollUpdate() {
    $(uiSelectors.question).text(PollS.question());
    var backgroundURL = PollS.background();
    if(backgroundURL) {
      $(uiSelectors.backgroundImage).css({'background-image': 'url(' + backgroundURL + ')'});
      $('body').addClass('event-response-withimage');
    } else {
      $('body').removeClass('event-response-withimage');
    }
    $('body').removeClass('hidden');
  }

  function initHeader() {
    var header = getParameterByName('h');
    $('.go-to-audienceQa').attr('href', window.location.href.replace('?h=1', '') + '/audienceQA?h=1');
    if (Number(header) === 1) {
      $('.header-template').show();
    } else {
      $('.header-template').hide();
    }
  }

  return {
    init: initialize,
    initHeader: initHeader
  };

})(jQuery, PollStore, UIElements);