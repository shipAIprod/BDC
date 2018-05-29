var FeedbackList = (function ($, uiSelectors, request) {
  var currentLength = 0;

  function clear() {
    $(uiSelectors.FeedbackList).empty();
    currentLength = 0;
  }

  function add(feedback) {
    if(!feedback.length) return;
    var $feedback;
    var insertionStrategy = feedback.length ? 'prepend' : 'append';
    for(var i = 0; i < feedback.length; ++i) {
      $feedback = $('.templates ' + uiSelectors.feedbackListItem).clone();
      $feedback.find(uiSelectors.feedbackListItemText).text(feedback[i]);
      $(uiSelectors.feedbackList)[insertionStrategy]($feedback);
    }
    currentLength += feedback.length;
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