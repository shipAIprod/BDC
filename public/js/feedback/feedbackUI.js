var FeedbackUI = (function($, uiSelectors, PollS, feedbackList) {
  'use strict';

  var newPoll = false;
  var feedbackTextLimit = {
    wordCloud: 25,
    qa: 300,
  };

  var isAlreadySubmitted = false;

  function initialize() {
    setupListeners();
    $(uiSelectors.feedbackInput).attr(uiSelectors.feedbackCharCountAttr, feedbackTextLimit[PollS.type()]);
    PollS.register([{
        name: 'newActive',
        callback: onPollUpdate
      },
      {
        name: 'feedback',
        callback: onPollFeedback
      },
      {
        name: 'featureChange',
        callback: onFeatureChanged
      }
    ]);
  }

  function setupListeners() {
    //-- Submit Response
    $(uiSelectors.submitFeedback).on('click', function(e) {
      e.preventDefault();

      if (!isAlreadySubmitted) {
        submitFeedback();
      }
    });

    $(uiSelectors.feedbackInput).on('keydown', function(e) {
      if(($(this).is('input') || e.shiftKey) && 13 === +e.keyCode) {
        submitFeedback();
      }
    });

    $(uiSelectors.showResponses).on('click', function(e) {
      e.preventDefault();
      showFeedbackList();
    });

    $(uiSelectors.showFeedbackInput).on('click', function(e) {
      e.preventDefault();
      $(uiSelectors.allResponsesSlide).removeClass('response-allvotes--visible');
      $('.content--responseinit').removeClass('content--altstate');
      $(uiSelectors.feedbackInput).val("").change();

      setTimeout(function() {
        $(uiSelectors.feedbackInput).focus();
      }, 500);
    })
    .click();

    $(uiSelectors.feedbackCharCount).each(function() {
      var characterCount = parseInt($(this).attr(uiSelectors.feedbackCharCountAttr));
      $(this).characterCounter({
        limit: characterCount,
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

    $('#feedback-text').keydown(function (event) {
      if ((event.metaKey || event.ctrlKey) &&  event.keyCode == 13) {
        $(uiSelectors.feedbackInput).val($(uiSelectors.feedbackInput).val() + '\n');
      } else if (event.keyCode === 13) {
        submitFeedback();
      }
    });
  }

  function onSubmitFeedback(err) {
    $(uiSelectors.responseReceivedConfirmation + (err ? +uiSelectors.failed : uiSelectors.success)).addClass('response-confirmation-visible');
    setTimeout(function() {
      $(uiSelectors.responseReceivedConfirmation).removeClass('response-confirmation-visible');
      $(uiSelectors.submitFeedback).removeClass('btn--loading').attr('disabled', false);
      isAlreadySubmitted = false;
    }, 700);
    if (!err) {
      showFeedbackList(true);
      if (PollS.nextLinkButtonText() && PollS.nextLink()) {
        $('.btn-nextpoll').attr('href', PollS.nextLink()).html(PollS.nextLinkButtonText() + '<i class="icon-arrow"></i>').show();
        $('body').addClass('show-results');
      } else {
        $('.btn-nextpoll').hide();
      }
      PollS.putStoryLink();
    }
  }

  function submitFeedback() {
    var response = $(uiSelectors.feedbackInput).val().trim();
    if (!response || response.length > feedbackTextLimit[PollS.type()]) return;
    isAlreadySubmitted = true;
    $(uiSelectors.feedbackInput).blur();
    $(uiSelectors.submitFeedback).attr('disabled', true).addClass('btn--loading');

    if (captchaEnabled) {
      grecaptcha.ready(function() {
        grecaptcha.execute(recaptchaKey, {
          action: 'vote'
        })
        .then((token) => {
          PollS.submitFeedback({
            text: response,
            recaptchaToken: token
          }, onSubmitFeedback);
        });
      });
    } else {
      PollS.submitFeedback({ text: response }, onSubmitFeedback);
    }
  }

  function showFeedbackList(submittedFeedback) {
    $(uiSelectors.feedbackInput).blur();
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
    feedbackList.add(newPoll ? PollS.feedback() : PollS.feedbackDiff(), newPoll);
    newPoll = false;
  }

  function onFeatureChanged() {
    feedbackList.clear();
    feedbackList.add(PollS.feedback(), true);
  }

  return {
    init: initialize
  };

})(jQuery, UIElements, PollStore, FeedbackList);
