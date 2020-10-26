var SingleFeedbackView = (function () {
  'use strict';

  var qaSingleContainer = '.presentation__qasingle';
  var containerClass = '.list-questions-single';
  var childClass = '.question.common';
  var timeStampAttr = 'data-timestamp';
  var timeStampText = '.question__timestamp';
  var updateFeedbackTimeT = null;
  var feedbackInView;

  function appendFeedback(feedbacks, init) {
    feedbackInView = $('.owl-item.active ' + childClass).attr('data-id') || null;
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
          $(containerClass).prepend($question);
        } else {
          $(containerClass).trigger('add.owl.carousel', [$question, 0]);
        }
      } else if(question.action === 'remove') {
        var indexToRemove = $('[data-id="' + id + '"]').closest('.owl-item').index();
        $(containerClass)
          .data('owlCarousel')
          .removeItem(indexToRemove);
      }
    }
    init && initialize();
    $(containerClass).trigger('refresh.owl.carousel').removeClass('owl-hidden');
    if(feedbackInView && $(containerClass).find('[data-id="' + feedbackInView + '"]').length) {
      $(containerClass).trigger('to.owl.carousel', [$('[data-id="' + feedbackInView + '"]').closest('.owl-item').index(), 0]);
    }
  }

  function initialize() {
    $(containerClass).owlCarousel({
      items: 1,
      center: true,
      dots: false,
      autoPlay: false,
      rewind: false,
      navText: ['<i class="icon-arrow-alt left"></i>', '<i class="icon-arrow-alt"></i>'],
      nav: true,
      navSpeed: 800,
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

  function clear() {
    updateFeedbackTimeT && clearInterval(updateFeedbackTimeT);
    $(containerClass).trigger('destroy.owl.carousel');
    $(containerClass).remove();
    $(qaSingleContainer).append('<div class="list-questions-single"></div>');
  }

  function refresh() {
    $(containerClass).trigger('refresh.owl.carousel');
  }

  return {
    add: appendFeedback,
    clear: clear,
    refresh: refresh,
  };
})();
