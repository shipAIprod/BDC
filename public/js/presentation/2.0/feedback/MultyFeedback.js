var MultyFeedbacksView = (function () {
  function appendQuestion(selector, question) {
    var $question = $('.templates .question').clone();
    $question.find('.question__timestamp').text(new Date(question.receivedTimeStamp).toLocaleString());
    $question.find('.question__message').text(question.message);

    $(selector).append($question);
  }

  function initMultyFeedbacks(feedbacks) {
    $('.presentation__qawall').empty();
    $('.presentation__qawall').append('<div class="list-questions"></div>');

    feedbacks.forEach(function(feedback) {
      appendQuestion('.list-questions', feedback);
    });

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
  };
})();
