var FeedbackList = (function ($, uiSelectors, request) {
  var currentLength = 0;

  function clear() {
    $(uiSelectors.FeedbackList).empty();
    currentLength = 0;
  }

  function add(feedback, fullSet) {
    if(!feedback.length) return;
    var $feedback;
    var message;
    var insertionStrategy = currentLength ? 'prepend' : 'append';
    for(var id in feedback) {
      if(!feedback.hasOwnProperty(id)) continue;
      if(fullSet || feedback[id].action === 'add') {
        $feedback = $('.templates ' + uiSelectors.feedbackListItem).clone();
        $feedback.attr('data-id', id);
        if(fullSet) {
          message = feedback[id];
        } else {
          message = feedback[id].message;
        }
        $feedback.find(uiSelectors.feedbackListItemText).text(message);
        $(uiSelectors.feedbackList)[insertionStrategy]($feedback);
      } else if(feedback[id].action === 'remove') {
        $(uiSelectors.feedbackList).find('[data-id="' + id + '"]').remove();
      }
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