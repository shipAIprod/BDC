var PollUI = (function($, PollS) {
  'use strict';

  function initialize() {
    setupListeners();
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

  return {
    init: initialize
  };
})(jQuery, PollStore);