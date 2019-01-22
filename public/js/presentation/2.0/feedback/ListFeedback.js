var ListFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions-qa';
  var scrollContainer = '.presentation__qa';
  var scrollPosition;
  var isEven = true;

  function appendQuestion(question) {
    scrollPosition = $(scrollContainer).scrollTop();
    var questionClass = isEven ? 'question--alt' : '';
    var $container = $(containerClass);
    var $question = $('.templates .question.active').clone();
    $question.addClass(questionClass);
    $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
    $question.find('.question__q').text(question.message);

    $container.prepend($question);
    $(scrollContainer).scrollTop(scrollPosition);

    isEven = !isEven;
  }

  function clear() {
    $('.list-questions-qa').empty();
    isEven = true;
  }

  function initListFeedback(feedbacks, init) {
    if (init) {
      clear();
    }

    for (var key in feedbacks) {
      var feedback = feedbacks[key];
      appendQuestion(feedback, isEven);
    }
  }

  return {
    init: initListFeedback,
    clear: clear,
  };
})();
