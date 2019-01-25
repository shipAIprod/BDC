var ListFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions-qa';
  var scrollContainer = '.presentation__qa';
  var scrollPosition;
  var isEven = true;

  function appendQuestion(question, init) {
    scrollPosition = $(scrollContainer).scrollTop();
    var $container = $(containerClass);
    if(init || question.action === 'add') {
      var $question = $('.templates .question.active').clone();
      $question.addClass(isEven ? 'question--alt' : '');
      $question.attr('data-id', question.feedbackId);
      $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
      $question.find('.question__q').text(question.message);

      $container.prepend($question);
      isEven = !isEven;
    } else if(question.action === 'remove') {
      $container.find('[data-id="' + question.feedbackId + '"]').remove();
    }
    $(scrollContainer).scrollTop(scrollPosition);
  }

  function clear() {
    $('.list-questions-qa').empty();
    isEven = true;
  }

  function initListFeedback(feedbacks, init) {
    if (init) {
      clear();
    }

    var feedback;
    for (var key in feedbacks) {
      feedback = feedbacks[key];
      feedback.feedbackId = key;
      appendQuestion(feedback, init);
    }
  }

  return {
    init: initListFeedback,
    clear: clear,
  };
})();
