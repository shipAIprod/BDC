var ListFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions-qa';

  function appendQuestion(question, isEven) {
    var questionClass = isEven ? 'question--alt' : '';
    var $container = $(containerClass);
    var $question = $('.templates .question.active').clone();
    $question.addClass(questionClass);
    $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
    $question.find('.question__q').text(question.message);

    $container.prepend($question);
  }

  function clear() {
    $('.list-questions-qa').empty();
  }

  function initListFeedback(feedbacks, init) {
    if (init) {
      clear();
    }
    var index = 0;

    for (var key in feedbacks) {
      var feedback = feedbacks[key];
      var isEven = index++ % 2 === 0;
      appendQuestion(feedback, isEven);
    }
  }

  return {
    init: initListFeedback,
    clear: clear,
    append: appendQuestion,
  };
})();
