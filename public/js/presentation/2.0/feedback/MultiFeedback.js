var MultiFeedbackView = (function () {
  'use strict';

  var containerClass = '.list-questions';
  var childClass = '.question';

  function appendFeedback(feedbacks, init) {
    init && clear();
    feedbacks.forEach(function(question) {
      var $question = $('.templates ' + childClass).clone();
      $question.find('.question__timestamp').text(constructAnswerDate(question.receivedTimeStamp));
      $question.find('.question__q').text(question.message);
      if(init) {
        $(containerClass).append($question);
      } else {
        $(containerClass).prepend($question);
        $(containerClass).packery('prepended', $question).packery('layout');
      }
    });
    init && initialize();
  }

  function clear() {
    $('.presentation__qawall').empty();
    $('.presentation__qawall').append('<div class="list-questions"></div>');
  }

  function initialize() {
    $(containerClass).packery({
      itemSelector: childClass,
      gutter: 10,
      percentPosition: true,
    });
  }

  function refresh() {
    if($(containerClass + ' ' + childClass).length) {
      $(containerClass).packery('layout');
    }
  }

  return {
    add: appendFeedback,
    clear: clear,
    refresh: refresh,
  };
})();
