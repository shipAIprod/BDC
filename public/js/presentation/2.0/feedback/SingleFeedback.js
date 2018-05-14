var SingleFeedbackView = (function () {
  function appendQuestion(selector, question) { // question is a string not object
    var $question = $('.templates .question').clone();
    $question.find('.question__timestamp').text(new Date(question.receivedTimeStamp).toLocaleString());
    $question.find('.question__message').text(question.message);

    $(selector).append($question);
  }

  function initSingleFeedbacks(feedbacks) {
    $('.presentation__qasingle').empty();
    $('.presentation__qasingle').append('<div class="list-questions-single"></div>');

    feedbacks.forEach(function(feedback) {
      appendQuestion('.list-questions-single', feedback);
    });

    $('.list-questions-single').owlCarousel({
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
  };
})();
