$(document).ready(function($) {
  var ORIGIN = 'https://ourclimateourfuture.org';
  function listenForPostMessages() {
    var listener = function (event) {
      if (event.origin !== ORIGIN) {
        return;
      }
      try {
        var response = JSON.parse(event.data);
        if (response.command && response.command === 'enableContinueButton') {
          $('#continue-video').show();
          $('#poll-results').show();
        }
      } catch (error) {
        console.log('error', error);
      }
    };

    addEventListener("message", listener, false);
  }

  function attachEvents() {
    $('#continue-video').on('click', function() {
      PostMessage.send({'command': 'continueVideo'}, ORIGIN);
    });

    $('#poll-results').on('click', function() {
      PostMessage.send({'command': 'showResults'}, ORIGIN);
    });
  }

  function init() {
    listenForPostMessages();
    attachEvents()
  }
  init();
});
