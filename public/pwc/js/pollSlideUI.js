var PollSlideUI = (function($, UserS, PollS) {
  'use strict';

  var pollNumber = 1;

  function initialize() {
    PollS.register([
      {
        name: 'results',
        callback: onPollResults
      }
    ]);
    setupUI();
    setupListeners();
  }

  function refresh(pollNum) {
    pollNumber = pollNum;
    setupUI();
  }

  function setupUI() {
    $('.seq-slide-poll' + pollNumber + ' .phone-number').text(UserS.formattedPhoneNumber());
    $('.seq-slide-poll' + pollNumber + ' .web-endpoint').text(UserS.accountName());
    var options = PollS.options();
    for(var i = 0; i < options.length; ++i) {
      $('.seq-slide-poll' + pollNumber + ' .seq-poll-voting .option' + i).text('for ' + options[i]);
    }
    onPollResults();
  }

  function onPollResults() {
    var results = PollS.results();
    var $percentage;
    for(var i = 0; i < results.length; ++i) {
      $percentage = $('.seq-slide-poll' + pollNumber + ' .duo .option' + i + ' .perc');
      $percentage.find('.percentage').prop('number', $percentage.attr('data-perc'));
      $percentage.attr('data-perc', results[i]);
    }
    updateScores();
  }

  function setupListeners() {
    //
  }

  function updateScores() {
    var scores = $('.seq-slide-poll' + pollNumber + ' .duo .perc');
    scores.each(function() {
      var scorePerc = $(this).attr('data-perc');
      var scoreElem = $(this).find('.percentage');
      scoreElem.animateNumber({ number: scorePerc }, 1500);
    });
  }

  return {
    init: initialize,
    refresh: refresh
  };
})(jQuery, UserStore, PollStore);