var MultiFeedbackView = (function () {
  'use strict';

  var scrollContainer = '.presentation__qa';
  var containerClass = '.list-questions';
  var childClass = '.question';
  var timeStampAttr = 'data-timestamp';
  var timeStampText = '.question__timestamp';
  var updateFeedbackTimeT = null;
  var scrollPosition;

  function appendFeedback(feedbacks, init) {
    scrollPosition = $(scrollContainer).scrollTop();
    init && clear();
    var question;
    for(var id in feedbacks) {
      question = feedbacks[id];
      if(init || question.action === 'add') {
        var $question = $('.templates ' + childClass).clone();
        $question.attr('data-id', question.feedbackId);
        $question.attr(timeStampAttr, question.receivedTimeStamp);
        $question.find(timeStampText).text(constructAnswerDate(question.receivedTimeStamp));
        $question.find('.question__q').text(question.message);
        if(init) {
          $(containerClass).append($question);
        } else {
          $(containerClass).prepend($question);
          $(containerClass).packery('prepended', $question).packery('layout');
        }
      } else if(question.action === 'remove') {
        $(containerClass).packery('remove', $(containerClass).find('[data-id="' + id +'"]')).packery('layout');
      }
    }
    init && initialize();
    $(scrollContainer).scrollTop(scrollPosition);
  }

  function clear() {
    updateFeedbackTimeT && clearInterval(constructAnswerDate);
    $('.presentation__qawall').empty();
    $('.presentation__qawall').append('<div class="list-questions"></div>');
  }

  function initialize() {
    $(containerClass).packery({
      itemSelector: childClass,
      gutter: 10,
      percentPosition: true,
    });

    updateFeedbackTimeT = setInterval(updateFeedbackTimes, 15000);
  }

  function updateFeedbackTimes() {
    $(containerClass + ' ' + childClass).each(function() {
      var time = $(this).attr(timeStampAttr);
      if(!time) return;
      $(this).find(timeStampText).text(constructAnswerDate(time));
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
