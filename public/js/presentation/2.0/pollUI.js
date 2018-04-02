var PollUI = (function($, PollS) {
  'use strict';

  function initialize() {
    setupListeners();
    PollS.register([{
      name: 'change',
      callback: onPollUpdate
    },
    {
      name: 'newActive',
      callback: onPollNew
    }]);
  }

  function setupListeners() {
    $('.btn-startpoll').on('click', function(e) {
      e.preventDefault();
      $('.btn-startpoll').toggleClass('alternatestate');

      if ($(this).hasClass('alternatestate')) {
        $('body').addClass('pollstopped');
      } else {
        $('body').removeClass('pollstopped');
      }
      //activechart.reflow();
    });
    $('.btn-prev').on('click', function(e) {
      e.preventDefault();
      PollS.loadPrevious();
    });
    $('.btn-next').on('click', function(e) {
      e.preventDefault();
      PollS.loadNext()
    });
  }

  function onPollUpdate() {
    //PollS.getQuestionText();
  }

  function onPollNew() {
    //PollS.getQuestionText();
  }

  return {
    init: initialize,
    onPollUpdate: onPollUpdate,
    onPollNew: onPollNew
  };
})(jQuery, PollStore);