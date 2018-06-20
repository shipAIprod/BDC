var ListFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions-qa';

  function appendQuestion(question) {
    var $container = $(containerClass);
    var $question = $('.templates .question.active').clone();
    $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
    $question.find('.question__content p').text(question.message);

    $container.insertBefore($question, $container.firstChild);
  }

  function clear() {
    $('.presentation__qalist').empty();
    $('.presentation__qalist').append('<div class="list-questions-qa"></div>');
  }

  function initListFeedback(feedbacks) {
    clear();

    feedbacks.forEach(appendQuestion);
  }

  return {
    init: initListFeedback,
    clear: clear,
    append: appendQuestion,
  };
})();
