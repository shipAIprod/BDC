var SingleFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions-single';
  var handle = null;

  function appendFeedback(feedbacks, init) {
    init && clear();
    feedbacks.forEach(function(question) {
      var $question = $('.templates .question').clone();
      $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
      $question.find('.question__q').text(question.message);
      if(init) {
        // TODO: The order in which items are sent is DESC, should be ASC for this view, or prepend on add.owl.carousel
        $(containerClass).append($question);
      } else {
        handle && handle.trigger('add.owl.carousel', [$question, 0]);
      }
    });
    init && initialize();
    handle && handle.trigger('refresh.owl.carousel');
  }

  function initialize() {
    handle = $(containerClass).owlCarousel({
      singleItem: true,
      autoPlay: false,
      navigation: true,
      paginationSpeed: 800,
      slideSpeed: 800,
      rewindNav: false,
      navigationText: ['<i class="icon-arrow"></i>', '<i class="icon-arrow"></i>'],
    });
  }

  function clear() {
    $('.presentation__qasingle').empty();
    $('.presentation__qasingle').append('<div class="list-questions-single"></div>');
    handle = null;
  }

  function refresh() {
    handle && handle.trigger('refresh.owl.carousel');
  }

  return {
    add: appendFeedback,
    clear: clear,
    refresh: refresh,
  };
})();
