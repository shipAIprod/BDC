var FeedbackList = (function ($, uiSelectors, request) {
  var currentLength = 0;

  function clear() {
    $(uiSelectors.feedbackList).empty();
    currentLength = 0;
  }

  function add(feedback, fullSet) {
    var $feedback;
    var message;
    var counter = 0;
    for(var id in feedback) {
      if(!feedback.hasOwnProperty(id)) continue;
      counter++;
      if(fullSet || feedback[id].action === 'add') {
        $feedback = $('.templates ' + uiSelectors.feedbackListItem).clone();
        $feedback.attr('data-id', id);
        if(fullSet) {
          message = feedback[id];
        } else {
          message = feedback[id].message;
        }
        $feedback.find(uiSelectors.feedbackListItemText).text(message);
        $(uiSelectors.feedbackList).prepend($feedback);
      } else if(feedback[id].action === 'remove') {
        $(uiSelectors.feedbackList).find('[data-id="' + id + '"]').remove();
      }
    }
    currentLength += counter;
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