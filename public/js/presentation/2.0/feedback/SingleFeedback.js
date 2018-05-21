var SingleFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions-single';

  function appendQuestion(question) {
    var $question = $('.templates .question').clone();
    $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
    $question.find('.question__q').text(question.message);

    $(containerClass).append($question);
  }

  function initSingleFeedbacks(feedbacks) {
    $('.presentation__qasingle').empty();
    $('.presentation__qasingle').append('<div class="list-questions-single"></div>');

    feedbacks.forEach(appendQuestion);

    $(containerClass).owlCarousel({
      singleItem: true,
      autoPlay: false,
      navigation: true,
      paginationSpeed: 800,
      slideSpeed: 800,
      rewindNav: false,
      navigationText: ['<i class="icon-arrow"></i>', '<i class="icon-arrow"></i>'],
    });
  }

  function showSingle() {
    $('.presentation__qawall').addClass('hide');
    $('.presentation__qasingle').removeClass('hide');
  }

  function clear() {
    $('.presentation__qasingle').empty();
  }

  return {
    init: initSingleFeedbacks,
    show: showSingle,
    clear: clear,
    append: appendQuestion,
  };
})();
