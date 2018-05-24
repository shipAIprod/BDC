var FeedbackUI = (function($, uiSelectors, PollS, feedbackList) {
  'use strict';

  var newPoll = false;
  var feedbackTextLimit = 25;

  function initialize() {
    setupListeners();
    $().attr(uiSelectors.feedbackCharCountAttr, feedbackTextLimit);
    PollS.register([{
        name: 'newActive',
        callback: onPollUpdate
      },
      {
        name: 'feedback',
        callback: onPollFeedback
      }
    ]);
  }

  function setupListeners() {
    //-- Submit Response
    $(uiSelectors.submitFeedback).on('click', function(e) {
      e.preventDefault();
      var response = $(uiSelectors.feedbackInput).val().trim();
      if (!response) return;
      $(this).attr('disabled', true).addClass('btn--loading');
      PollS.submitFeedback(response, function(err) {
        $(uiSelectors.responseReceivedConfirmation + (err ? +uiSelectors.failed : uiSelectors.success)).addClass('response-confirmation-visible');
        setTimeout(function() {
          $(uiSelectors.responseReceivedConfirmation).removeClass('response-confirmation-visible');
          $(uiSelectors.submitFeedback).removeClass('btn--loading').attr('disabled', false);
        }, 700);
        if (!err) {
          showFeedbackList(true);
        }
      });
    });

    $(uiSelectors.showResponses).on('click', function(e) {
      e.preventDefault();
      showFeedbackList();
    });

    $(uiSelectors.showFeedbackInput).on('click', function(e) {
      e.preventDefault();
      $(uiSelectors.allResponsesSlide).removeClass('response-allvotes--visible');
      $('.content--responseinit').removeClass('content--altstate');

      $(uiSelectors.feedbackInput).val("");

      setTimeout(function() {
        $(uiSelectors.feedbackInput).focus();
      }, 500);
    });

    $(uiSelectors.feedbackCharCount).each(function() {

      var charactercount = parseInt($(this).attr(uiSelectors.feedbackCharCountAttr));
      $(this).characterCounter({
        limit: charactercount,
        onExceed: function(count) {
          $('.form-group--response').addClass('has-error');
          $(uiSelectors.submitFeedback).addClass('disabled');
        },
        onDeceed: function(count) {
          $('.form-group--response').removeClass('has-error');
          $(uiSelectors.submitFeedback).removeClass('disabled');
        }
      });
    });

    // TODO: Like feedback, upcoming
    $(uiSelectors.likeFeedback).on('click', function(e) {
      e.preventDefault();
      $(this).toggleClass('active');
      feedbackList.like();
    });
  }

  function showFeedbackList(submittedFeedback) {
    $(uiSelectors.allResponsesSlide).addClass('response-allvotes--visible');
    $('.content--responseinit').addClass('content--altstate');
  }

  function onPollUpdate() {
    newPoll = true;
  }

  function onPollFeedback() {
    if (newPoll) {
      feedbackList.clear();
    }
    feedbackList.add(newPoll ? PollS.feedback() : PollS.lastReceivedFeedback());
    newPoll = false;
  }

  return {
    init: initialize
  };

})(jQuery, UIElements, PollStore, FeedbackList);
