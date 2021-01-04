$(document).ready(function($) {
  var ORIGIN = 'https://ourclimateourfuture.org';
  var timestamp;
  var interval;

  function collectData() {
    var pollInfo = Poll.getPollInfo();
    var data = [
      ['Date: ' + new Date(pollInfo.stopDate), '', 'Results (in #s)', 'Results (%)']
    ];
    var options = pollInfo.poll_questions[0].poll_options;
    var votePercent = 0;
    var voteCount = 0;
    var question = pollInfo.poll_questions[0].question.replace('<sub>', '').replace('</sub>', '');
    data.push(['Poll', question, '', '']);
    if (typeof currentVotes === 'undefined') return data;
    for (var i = 0; i < options.length; ++i) {
      votePercent = currentVotes['id' + options[i].id];
      if (votePercent !== 0) {
        voteCount = Math.round(totalVotes * votePercent / 100);
      } else {
        voteCount = 0;
      }
      data.push(['Option ' + (i + 1), options[i].optionText, voteCount, currentVotes['id' + options[i].id]]);
    }
    data.push(['Total', '---', totalVotes, '100%']);
    return data;
  }

  function attachEvents() {
    $('#continue-video').on('click', function(e) {
      e.preventDefault();
      PostMessage.send({'command': 'continueVideo', 'pollResults': collectData()}, ORIGIN);
    });

    $('#show-correct-answer').on('click', function(e) {
      e.preventDefault();
      $('.show-results').addClass('show-correct-option');
    });
  }

  function putStoryLink() {
    var storyLink = Poll.getStoryLink();
    if (!storyLink.text && !storyLink.url) {
      $('.vote-explanation').hide();
    } else {
      storyLink.text && $('.vote-explanation-inner p').html(storyLink.text + ' ');
      if (storyLink.url) {
        var $link = $('.templates .read-more').clone();
        $link.attr('href', storyLink.url);
        $('.vote-explanation-inner p').append($link);
      }
    }
  }

  function showIntro() {
    templateReady = false;
    $('body').removeClass('start delayedstart').addClass('withintro');
    $('.intro').addClass('show');
    preloaderComplete();
  }

  /**
   * Automatically stop the poll if there is an inactivity at least 30 seconds
   */
  function checkVotes() {
    if (totalVotes !== 0) {
      clearInterval(interval);
    } else if (timestamp && Math.round(new Date().getTime() / 1000) - timestamp === 60) {
      switchToResults();
    } else if (timestamp && Math.round(new Date().getTime() / 1000) - timestamp === 90) {
      PostMessage.send({'command': 'continueVideo', 'pollResults': collectData()}, ORIGIN);
      clearInterval(interval);
    }
  }

  function checkInactivity() {
    var withIntro = $('body').hasClass('withintro');
    if (withIntro) {
      $('.btn-closeintro').on('click', function(e) {
        timestamp = Math.round(new Date().getTime() / 1000);
        interval = setInterval(checkVotes, 1000);
      });
    } else {
      timestamp = Math.round(new Date().getTime() / 1000);
      interval = setInterval(checkVotes, 1000);
    }
  }

  function listenForPostMessages() {
    var listener = function (event) {
      if (event.origin !== ORIGIN) {
        return;
      }
      try {
        var response = JSON.parse(event.data);
        if (!response.command) return;
        switch (response.command) {
          case 'enableControls':
            $('#continue-video').show();
            $('#poll-results').show();
          break;
          case 'showIntro':
            showIntro();
          break;
          case 'checkInactivity':
            checkInactivity();
          break;
        }
      } catch (error) {
        console.log('error', error);
      }
    };

    addEventListener("message", listener, false);
  }

  function init() {
    listenForPostMessages();
    attachEvents();
    BrowserStorage.subscribe('pollSettings', function(data) {
      setTimeout(function() {
        putStoryLink();
      }, 0);
    });
  }
  init();
});
