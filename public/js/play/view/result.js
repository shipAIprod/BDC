/*
#3CA2F2
#FFF
#ED462F
*/
/*
resultView
voteView
GameView
accountView
*/
var ResultView = (function($, PollS) {
  var selectors = {
    templates: {
      selector: '.templates',
      question: {
        text: '.question-text'
      }
      resultOption: {
        container: '.result-options',
        selector: '.result-item',
        image: '.option-image',
        index: '.option-index',
        text: '.option-text',
        percentage: '.option-percent'
      },
      account: {
        phoneNumber: '.phone-number'
      }
    }
  };

  function registerForEvents() {
    //
  }

  function onNewPoll() {
    //
  }

  function onPollChange() {
    //
  }

  function onResults() {
    //
  }

  function setupPoll() {
    //
  }

  function setResultOptions(data) {
    //
  }

  function getResultOptionTemplate(data) {
    //
  }

  function setupQuestion(text) {
    //
  }

  function populatePhoneNumber(number) {
    //
  }

  return {
    //
  };
})(jQuery, PollStore);
