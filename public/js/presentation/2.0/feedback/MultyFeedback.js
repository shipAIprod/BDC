var MultyFeedbacksView = (function () {
  'use strict';

  function appendQuestion(question) {
    var $question = $('.templates .question').clone();
    $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
    $question.find('.question__q').text(question.message);

    $('.list-questions').append($question);
  }

  function initMultyFeedbacks(feedbacks) {
    $('.presentation__qawall').empty();
    $('.presentation__qawall').append('<div class="list-questions"></div>');

    feedbacks.forEach(appendQuestion);

    $('.list-questions').packery({
      itemSelector: '.question',
      gutter: 10,
      percentPosition: true,
    });
  }

  function showMulty() {
    $('.presentation__qawall').removeClass('hide');
    $('.presentation__qasingle').addClass('hide');
  }

  function clear() {
    $('.presentation__qawall').empty();
  }

  return {
    init: initMultyFeedbacks,
    show: showMulty,
    clear: clear,
    append: appendQuestion,
  };
})();
