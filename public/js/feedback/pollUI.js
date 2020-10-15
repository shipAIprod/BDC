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

  return {
    init: initialize
  };

})(jQuery, PollStore, UIElements);