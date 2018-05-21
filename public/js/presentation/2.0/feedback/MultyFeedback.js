var MultyFeedbacksView = (function () {
  'use strict';

  var containerClass = '.list-questions';

  function appendQuestion(question) {
    var $question = $('.templates .question').clone();
    $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
    $question.find('.question__q').text(question.message);

    $(containerClass).append($question);
  }

  function clear() {
    $('.presentation__qawall').empty();
    $('.presentation__qawall').append('<div class="list-questions"></div>');
  }

  function initMultyFeedbacks(feedbacks) {
    clear();

    feedbacks.forEach(appendQuestion);

    $(containerClass).packery({
      itemSelector: '.question',
      gutter: 10,
      percentPosition: true,
    });
  }

  function showMulty() {
    $('.presentation__qawall').removeClass('hide');
    $('.presentation__qasingle').addClass('hide');
  }

  return {
    init: initMultyFeedbacks,
    show: showMulty,
    clear: clear,
    append: appendQuestion,
  };
})();
