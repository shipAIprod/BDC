var SingleFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions-single';
  var childClass = '.question';
  var timeStampAttr = 'data-timestamp';
  var timeStampText = '.question__timestamp';
  var updateFeedbackTimeT = null;
  var handle = null;

  function appendFeedback(feedbacks, init) {
    init && clear();
    feedbacks.forEach(function(question) {
      var $question = $('.templates ' + childClass).clone();
      $question.attr(timeStampAttr, question.receivedTimeStamp);
      $question.find(timeStampText).text(constructAnswerDate(question.receivedTimeStamp));
      $question.find('.question__q').text(question.message);
      if(init) {
        // TODO: The order in which items are sent is DESC, should be ASC for this view, or prepend on add.owl.carousel
        $(containerClass).append($question);
      } else {
        handle.trigger('add.owl.carousel', [$question]);
      }
    });
    init && initialize();
    handle.trigger('refresh.owl.carousel');
  }

  function initialize() {
    handle = $(containerClass).owlCarousel({
      items: 1,
      center: true,
      dots: false,
      autoPlay: false,
      rewind: false,
      navText: ['<i class="icon-arrow-alt left"></i>', '<i class="icon-arrow-alt"></i>'],
      nav: true,
      navSpeed: 800,
    });

    updateFeedbackTimeT = setInterval(updateFeedbackTimes, 15000);
  }

  function updateFeedbackTimes() {
    $(containerClass + ' ' + childClass).each(function() {
      var time = $(this).attr(timeStampAttr);
      if(!time) return;
      $(this).find(timeStampText).text(constructAnswerDate(time));
    });
  }

  function clear() {
    updateFeedbackTimeT && clearInterval(updateFeedbackTimeT);
    $(containerClass).empty();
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
