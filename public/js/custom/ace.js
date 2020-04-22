$(document).ready(function($) {
  var ORIGIN = 'https://ourclimateourfuture.org';
  var voteCount = 0;
  var timestamp = Math.round(new Date().getTime() / 1000);
  var interval;

  function attachEvents() {
    $('#continue-video').on('click', function(e) {
      e.preventDefault();
      PostMessage.send({'command': 'continueVideo'}, ORIGIN);
    });

    $('#poll-results').on('click', function(e) {
      e.preventDefault();
      PostMessage.send({'command': 'showResults'}, ORIGIN);
    });
  }

  function putStoryLink() {
    if (Poll.haveStoryLink()) {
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
    } else {
      $('.vote-explanation').hide();
    }
  }

  function showIntro() {
    templateReady = false;
    $('body').removeClass('start delayedstart').addClass('withintro');
    $('.intro').addClass('show');
    preloaderComplete();
  }

  /**
   * Automatically stop the poll if there is an inactivity at least 30 minutes
   */
  function checkVotes() {
    if (voteCount !== totalVotes) {
      voteCount = totalVotes;
      timestamp = Math.round(new Date().getTime() / 1000);
    } else if (Math.round(new Date().getTime() / 1000) - timestamp === 30) {
      PostMessage.send({'command': 'continueVideo'}, ORIGIN);
      clearInterval(interval);
    }
  }

  function checkInactivity() {
    interval = setInterval(checkVotes, 1000);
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
    putStoryLink();
  }
  init();
});
