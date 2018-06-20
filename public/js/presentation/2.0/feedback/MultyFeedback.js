var MultyFeedbacksView = (function () {
  'use strict';

  var containerClass = '.list-questions';

  function appendQuestion(question) {
    var $question = $('.templates .question.common').clone();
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

  return {
    init: initMultyFeedbacks,
    clear: clear,
    append: appendQuestion,
  };
})();
