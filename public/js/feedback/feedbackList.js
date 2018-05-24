var FeedbackList = (function ($, uiSelectors, request) {

  function clear() {
    $(uiSelectors.FeedbackList).empty();
  }

  function add(feedback) {
    if(!feedback.length) return;
    var $feedback;
    for(var i = 0; i < feedback.length; ++i) {
      $feedback = $('.templates ' + uiSelectors.feedbackListItem).clone();
      $feedback.find(uiSelectors.feedbackListItemText).text(feedback[i]);
      $(uiSelectors.feedbackList).append($feedback);
    }
  }

  function like() {
    // TODO: Like feedback, upcoming
  }

  return {
    clear: clear,
    add: add,
    like: like
  };
})(jQuery, UIElements, SecureRequest);