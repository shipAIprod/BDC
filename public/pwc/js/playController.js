var Controller = (function($, initPollId, PollS, pollSlideUI) {
  'use strict';

  var players = [];
  var playerIds = [
    'vid1',
    'vid2',
    'vid3',
    'vid4',
    'vid5',
    'vid6',
    'vid7',
    'vid8',
    'vid9',
    'vid10',
    'vid11'
  ];
  var videoPlaying = false;
  var slideType = '';
  var currentPoll = 1;
  var newPoll = 1;
  var loadingPollData = false;
  var currentSlide = null;
  var slideSequence;
  var slideOfInterest1 = 6,
      slideOfInterest2 = 9,
      slideOfInterest3 = 12,
      slideOfInterest4 = 15,
      slideOfInterest5 = 18;

  function initialize() {
    setupUI();
    setupListeners();
    PollS.init([initPollId], {
      switchOnNewPoll: false
    });
    PollS.register([
      {
        name: 'newActive',
        callback: setupSelectedPoll
      }
    ]);
    pollSlideUI.init();
    initYoutubeIframeAPI();
  }

  function initYoutubeIframeAPI() {
    var tag = document.createElement('script');
    tag.id = 'iframe-api';
    tag.src = 'https://www.youtube.com/iframe_api';
    var firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    window.onYouTubeIframeAPIReady = function() {
      console.log('onYouTubeIframeAPIReady');
      for (var i = 0; i < playerIds.length; i++) {
        players.push(createPlayer(playerIds[i]));
      }
    };
  }

  function setupUI() {
    slideSequence = sequence(document.getElementById("pres"), {
      fadeStepWhenSkipped: false,
      cycle: false,
      preloader: true
    });

    $('.pres-paging-total').text($('.seq-canvas .seq-slide').length);
  }

  function setupListeners() {
    $('.btn-fullscreen').on('click', function(e) {
      e.preventDefault();
      toggleFullScreen();
    });

    $('body').on('nextSlide', onNextSlideRequest);

    $(window).keydown(function(e) {
      if (e.which === 66) { // 'b'
        showDecideModal();
      } else if (e.which === 70) { // 'f'
        toggleFullScreen();
      }

      if(loadingPollData) return;
      if (e.which === 49) { // '1'
        slideSequence.goTo(slideOfInterest1, 1);
      } else if (e.which === 50) { // '2'
        slideSequence.goTo(slideOfInterest2, 1);
      } else if (e.which === 51) { // '3'
        slideSequence.goTo(slideOfInterest3, 1);
      } else if (e.which === 52) { // '4'
        slideSequence.goTo(slideOfInterest4, 1);
        } else if (e.which === 53) { // '5'
        slideSequence.goTo(slideOfInterest5, 1);
      } else if(e.which === 37) { // 'left arrow'
        slideSequence.prev();
      } else if(e.which === 39) { // 'right arrow'
        onNextSlideRequest();
      }
    });

    $(document).on('webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange', function() {
      $('body').toggleClass('fullscreen');
    });

    $('.btn-prev').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      slideSequence.prev();
    });

    $('.btn-next').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      onNextSlideRequest();
    });

    $('.btn-poll1').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      slideSequence.goTo(slideOfInterest1, 1);
    });

    $('.btn-poll2').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      slideSequence.goTo(slideOfInterest2, 1);
    });

    $('.btn-poll3').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      slideSequence.goTo(slideOfInterest3, 1);
    });

    $('.btn-poll4').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      slideSequence.goTo(slideOfInterest4, 1);
    });

    $('.btn-poll5').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      slideSequence.goTo(slideOfInterest5, 1);
    });

    $('.btn-home').on('click', function(e) {
      e.preventDefault();
      if(loadingPollData) return;
      slideSequence.goTo(1, 1);
    });

    $('[data-slide]').on('click', function(e) {
      if(loadingPollData) return;
      slideSequence.goTo(+$(this).attr('data-slide'), 1);
    });

    slideSequence.animationStarted = onNewSlide;

    // Auto Hide / Show footer
    if ($('.autohide').length) {
      var timer;
      var hideControls = function() {
        $('body').addClass('ctrlshidden');
      };
      timer = setTimeout(hideControls, 2000);
      window.onmousemove = function() {
        clearTimeout(timer);
        timer = setTimeout(hideControls, 2000);
        $('body').removeClass('ctrlshidden');
      };

    }
  }

  function loadPollData() {
    if(currentPoll === newPoll) {
      return;
    }
    loadingPollData = true;
    var loadFxn = 'loadNext';
    if(currentPoll > newPoll) {
      loadFxn = 'loadPrevious';
    }
    PollS[loadFxn](function(err) {
      if(err) {
        loadingPollData = false;
        console.log('Failed to load poll data');
      }
      if(loadFxn === 'loadPrevious') {
        currentPoll--;
      } else {
        currentPoll++;
      }
      if(currentPoll !== newPoll) {
        loadPollData();
      }
    });
  }

  function setupSelectedPoll() {
    loadingPollData = false;
    pollSlideUI.refresh(currentPoll);
  }

  function onNextSlideRequest() {
    if(slideType === 'poll') {
      var results = PollS.results();
      if(results[0] === results[1]) {
        showDecideModal();
      } else if(results[0] > results[1]) {
        slideSequence.next();
      } else {
        slideSequence.goTo(slideSequence.currentStepId + 2, 1);
      }
    } else if(slideType === 'video' && $('.seq-canvas .seq-slide').eq(slideSequence.currentStepId).hasClass('seq-slide-video')) {
      slideSequence.goTo(slideSequence.currentStepId + 2, 1);
    } else {
      slideSequence.next();
    }
  }

  function toggleFullScreen() {
    if (!document.fullscreenElement &&
      !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      } else if (document.documentElement.msRequestFullscreen) {
        document.documentElement.msRequestFullscreen();
      } else if (document.documentElement.mozRequestFullScreen) {
        document.documentElement.mozRequestFullScreen();
      } else if (document.documentElement.webkitRequestFullscreen) {
        document.documentElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  }

  function createPlayer(playerId) {
    return new YT.Player(playerId, {
      events: {
        onReady: onPlayerReady
      }
    });
  }

  function onPlayerReady(e) {
    console.log('onPlayerReady', e);
  }

  function onNewSlide(id, sequence) {
    currentSlide = $('.seq-canvas .seq-slide').eq(id - 1);
    // Turn off any video if it's playing
    if (videoPlaying) {
      for(var i = 0; i < players.length; ++i) {
        players[i].stopVideo && players[i].stopVideo();
      }

      videoPlaying = false;
    }

    $('.btn-intro').addClass('d-none');
    if (currentSlide.hasClass('seq-slide-poll')) {
      //$('.btn-intro').removeClass('d-none');
      slideType = 'poll';
      setupPollSlide();
    } else if (currentSlide.hasClass('seq-slide-video')) {
      slideType = 'video';
      var video = currentSlide.find('.seq-video');
      var videoId = parseInt(video.attr('data-videoid'));

      players.length &&
      players[videoId].playVideo &&
      players[videoId].playVideo();
      videoPlaying = true;
    } else {
      slideType = '';
    }

    // Update slide paging
    $('.pres-paging-current').text(id);

    if (id > slideOfInterest1) {
      $('.btn-poll1').addClass('active');
    } else {
      $('.btn-poll1').removeClass('active');
    }

    if (id > slideOfInterest2) {
      $('.btn-poll2').addClass('active');
    } else {
      $('.btn-poll2').removeClass('active');
    }

    if (id > slideOfInterest3) {
      $('.btn-poll3').addClass('active');
    } else {
      $('.btn-poll3').removeClass('active');
    }

    if (id > slideOfInterest4 ) {
      $('.btn-poll4').addClass('active');
    } else {
      $('.btn-poll4').removeClass('active');
    }

    if (id > slideOfInterest5 ) {
      $('.btn-poll5').addClass('active');
    } else {
      $('.btn-poll5').removeClass('active');
    }
  }

  function setupPollSlide() {
    var pollNumber = 1;
    while(!currentSlide.hasClass('seq-slide-poll' + pollNumber)) {
      pollNumber++;
    }
    newPoll = pollNumber;
    loadPollData();
  }

  function showDecideModal() {
    var optionTexts = PollS.options();
    for(var i = 0; i < optionTexts.length; ++i) {
      $('#modal-decide .option' + i + ' img').attr('src', 'static/pwc/img/thumb-video-' + optionTexts[i].toLowerCase() + '.jpg').attr('alt', optionTexts[i]);
      $('#modal-decide .option' + i).attr('data-slide', slideSequence.currentStepId + i + 1);
    }
    $('#modal-decide').modal('show');
  }

  return {
    init: initialize
  };
})(jQuery, initPollId, PollStore, PollSlideUI);
