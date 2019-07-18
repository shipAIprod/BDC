var PollSlideUI = (function($, PollS) {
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

  function vote(optionIndex) {
    PollS.vote({
      optionIndex: optionIndex
    }, function() {
      $('body').trigger('nextSlide');
    })
  }

  function setupListeners() {
    $('.seq-poll-btns .btn-primary').on('click', function(e) {
      e.preventDefault();
      vote($(this).hasClass('option0') ? 0 : 1);
    });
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
})(jQuery, PollStore);