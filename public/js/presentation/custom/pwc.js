// JavaScript Document

//-- Initi YouTube Videos
var playerInfoList = [{
    id: 'vid1',
    height: '390',
    width: '640',
    videoId: 'wgj2YM0fLEI'
  }, {
    id: 'vid2',
    height: '390',
    width: '640',
    videoId: 'm2AZrB1bnv0'
  }, {
    id: 'vid3',
    height: '390',
    width: '640',
    videoId: '4NtStu81tIk'
  }, {
    id: 'vid4',
    height: '390',
    width: '640',
    videoId: 'I6eir-OML2M'
  },
  {
    id: 'vid5',
    height: '390',
    width: '640',
    videoId: '68IUx1YJZac'
  }, {
    id: 'vid6',
    height: '390',
    width: '640',
    videoId: 'P5IAqCqRteA'
  }, {
    id: 'vid7',
    height: '390',
    width: '640',
    videoId: 'lykyc8VYgMQ'
  }, {
    id: 'vid8',
    height: '390',
    width: '640',
    videoId: '0zZZsqIUWxo'
  }, {
    id: 'vid9',
    height: '390',
    width: '640',
    videoId: 'QqnfDpTmQlg'
  }, {
    id: 'vid10',
    height: '390',
    width: '640',
    videoId: 'Owfoko0Waig'
  }, {
    id: 'vid11',
    height: '390',
    width: '640',
    videoId: '5_ERgoqSZ7Y'
  }
];

function onYouTubeIframeAPIReady() {
  if (typeof playerInfoList === 'undefined') return;

  for (var i = 0; i < playerInfoList.length; i++) {
    var curplayer = createPlayer(playerInfoList[i]);
    players[i] = curplayer;
  }
}

var players = new Array();

function createPlayer(playerInfo) {
  return new YT.Player(playerInfo.id, {
    height: playerInfo.height,
    width: playerInfo.width,
    videoId: playerInfo.videoId,
    playerVars: {
      'rel': 0,
    }
  });
}


$(document).ready(function($) {

  //-- Get the Sequence element
  var sequenceElement = document.getElementById("pres");

  var options = {
    keyNavigation: true,
    fadeStepWhenSkipped: false,
    cycle: false,
    preloader: true
  }

  //-- Launch Sequence on the element, and with the options we specified above
  var mySequence = sequence(sequenceElement, options);

  //-- Show total number of slides
  $('.pres-paging-total').text($('.seq-canvas .seq-slide').length);

  var videoPlaying = false;
  var pollSlide = false;

  //-- Check sequence step content and play / stop playing videos
  mySequence.animationStarted = function(id, sequence) {

    var currentSlide = $('.seq-canvas .seq-slide').eq(id - 1);

    console.log('Slide ID = ' + (id - 1));
    console.log(currentSlide);
    console.log($(currentSlide).hasClass('seq-slide-white'));


    //-- Turn off any video if it's playing
    if (videoPlaying) {
      $(players).each(function(i) {
        this.stopVideo();
      });

      videoPlaying = false;
    }

    //-- If slide background is white adjust UI
    if (currentSlide.hasClass('seq-slide-white')) {
      // $('body').addClass('whitebg');
    } else {
      // $('body').removeClass('whitebg');
    }

    //-- If slide is poll show additional buttons
    if (currentSlide.hasClass('seq-slide-poll')) {
      $('.btn-intro').removeClass('d-none');
      pollSlide = true;
    } else {
      $('.btn-intro').addClass('d-none');
      pollSlide = false;
    }

    //-- If slide is video autoplay video
    if (currentSlide.hasClass('seq-slide-video')) {

      var video = currentSlide.find('.seq-video');
      var videoId = parseInt(video.attr('data-videoid'));

      players[videoId].playVideo();
      videoPlaying = true;

    }

    //-- Update slide paging
    $('.pres-paging-current').text(id);

    if (id > 6) {
      $('.btn-poll1').addClass('active');
    } else {
      $('.btn-poll1').removeClass('active');
    }

    if (id > 9) {
      $('.btn-poll2').addClass('active');
    } else {
      $('.btn-poll2').removeClass('active');
    }

    if (id > 15) {
      $('.btn-poll3').addClass('active');
    } else {
      $('.btn-poll3').removeClass('active');
    }

    if (id > 18) {
      $('.btn-poll4').addClass('active');
    } else {
      $('.btn-poll4').removeClass('active');
    }

  };


  // Go to specific slides
  var step1 = 6,
    step2 = 9,
    step3 = 12,
    step4 = 15;
  step5 = 18;

  $('.btn-poll1').on('click', function(e) {
    e.preventDefault();

    mySequence.goTo(step1, 1);
  });

  $('.btn-poll2').on('click', function(e) {
    e.preventDefault();

    mySequence.goTo(step2, 1);
  });

  $('.btn-poll3').on('click', function(e) {
    e.preventDefault();

    mySequence.goTo(step3, 1);
  });

  $('.btn-poll4').on('click', function(e) {
    e.preventDefault();

    mySequence.goTo(step4, 1);
  });

  $('.btn-poll5').on('click', function(e) {
    e.preventDefault();

    mySequence.goTo(step5, 1);
  });

  $('.btn-home').on('click', function(e) {
    e.preventDefault();

    mySequence.goTo(1, 1);
  });

  $('[data-slide').on('click', function(e) {
    e.preventDefault();

    var slideNo = $(this).attr('data-slide');

    mySequence.goTo(slideNo, 1);
  });


  //-- Auto Hide / Show footer
  if ($('.autohide').length != 0) {

    var timer;
    var timeout = function() {
      $('body').addClass('ctrlshidden');
    }
    timer = setTimeout(timeout, 2000);
    window.onmousemove = function() {
      clearTimeout(timer);
      timer = setTimeout(timeout, 2000);
      $('body').removeClass('ctrlshidden');
    };

  }


  //-- FullScreen mode
  $('.btn-fullscreen').on('click', function(e) {
    e.preventDefault();
    toggleFullScreen();
  });

  //-- Switch to fullscreen mode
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

  //-- Add body class in fullscreen mode
  $(document).on('webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange', function() {
    $('body').toggleClass('fullscreen');
  });


  //-- Show intro
  $('.btn-intro').on('click', function(e) {
    e.preventDefault();

    if (pollSlide) {
      $('body').addClass('introactive');
    }
    iii
  });

  //-- Close intro
  $('.btn-closeintro').on('click', function(e) {
    e.preventDefault();
    $('body').removeClass('introactive introvisible');
  });


  //-- Show branch modal
  $(window).keypress(function(e) {
    console.log(e.which);

    //-- Show Decide Modal on B
    if (e.which === 98) {
      $('#modal-decide').modal('show')
    }

    //-- Toggle Fullscreen on F
    if (e.which === 102) {
      toggleFullScreen();
    }

    //-- Go to poll 1 on 1
    if (e.which === 49) {
      mySequence.goTo(step1, 1);
    }

    //-- Go to poll 2 on 2
    if (e.which === 50) {
      mySequence.goTo(step2, 1);
    }

    //-- Go to poll 3 on 3
    if (e.which === 51) {
      mySequence.goTo(step3, 1);
    }

    //-- Go to poll 4 on 4
    if (e.which === 52) {
      mySequence.goTo(step4, 1);
    }

    //-- Go to poll 5 on 5
    if (e.which === 53) {
      mySequence.goTo(step4, 1);
    }

    //-- Toggle intro screen on I
    if (e.which === 105) {
      $('body').toggleClass('introactive');
    }

  });


  // updateScores( $('.seq-slide-poll1 .duo') );

  //-- Update percentages
  function updateScores(duo) {
    var scores = duo.find('.perc');
    scores.each(function() {

      var scorePerc = $(this).attr('data-perc');
      var scoreElem = $(this).find('.percentage');
      scoreElem.animateNumber({ number: scorePerc }, 1500);

    });
  }


});