/*
  . MUST be done in a way that it can largely reused for other presentation pages (word cloud + QA)
  . Use Sublime's constructor pattern
  . Move everything to 2.0 folder
  . Main controller instantiate Store
  . Instantiate Charts with seed data from Store
  . Register charts to receive updates from Store
  . Instantiate Instructions controller
  . Instantiate Poll controller
  . Instantiate User controller
  . Instantiate Embed controller
  . Set up UI listeners in various files, and they are passed appropriate controller Objects
  . Chart controller Object
  . All others inherit from it
  . Setting up Highcharts
  . Updating the charts on new data
  . Updating the color schemes
  I/O File: (jQuery) event handlers (main.js)
  Data file: Data store + maintain/serve latest data (poll.ejs)
  Line chart controller: Setup + maintainence
  Pie chart controller: Setup + maintainence
  Column chart controller: Setup + maintainence
  Instructions mode controller:
  Poll Controller: start/stop, reset, edit, etc
  User Controller: logo

  for (var optionId in data.response.set) {
    votes += data.response.set[optionId];
  }
*/

// -----------------

var Controller = (function($, UserS, PollUI, PollS) {
  'use strict';

  function initialize() {
    $('input[type="checkbox"].switch').checkbox({
      toggle: true
    });

    setupListeners();
    introCountDown();
    UserS.init(function(userInfo) {
      PollUI.init();
      PollS.init(UserS.accountName());
      PollS.register([
        {
          name: 'change',
          callback: function(data) {
            console.log('PollS change', data);
          }
        },
        {
          name: 'change',
          callback: function(data) {
            console.log('PollS change', data);
          }
        },
        {
          name: 'newActive',
          callback: function(data) {
            console.log('PollS newActive', data);
          }
        },
        {
          name: 'newActive',
          callback: function(data) {
            console.log('PollS newActive', data);
          }
        },
        {
          name: 'results',
          callback: function(data) {
            console.log('PollS results', data);
          }
        },
        {
          name: 'results',
          callback: function(data) {
            console.log('PollS results', data);
          }
        },
      ]);
    });
  }

  function introCountDown() {
    var count = 5;
    var countdown = setInterval(function() {
      $('.presentation__counter').text('0:0' + count);
      if (count === 0) {
        clearInterval(countdown);
        $('body').removeClass('introvisible');
      }
      count--;
    }, 1000);
  }

  function setupListeners() {
    $('.btn-group').each(function() {
      var group = $(this);
      var groupbtns = group.find('.btn');

      groupbtns.on('click', function(e) {
        e.preventDefault();
        groupbtns.removeClass('active');
        $(this).addClass('active');
      });
    });

    //-- Open & Close Settings
    $('.btn-showsettings').on('click', function(e) {
      e.preventDefault();
      $('body').addClass('sideopen');
    });

    $('.btn-closesidebar').on('click', function(e) {
      e.preventDefault();
      $('body').removeClass('sideopen');
    });

    $('body').on('click', function(e) {
      var clicked = $(e.target);

      if (clicked.parents('.presentation-side').length === 0 &&
        clicked.parents('.modal').length === 0 &&
        !clicked.hasClass('btn-settings')) {
        $('body').removeClass('sideopen');
      }
    });

    //-- Show intro
    $('.btn-showintrobox').on('click', function(e) {
      e.preventDefault();
      $('body').addClass('introactive');
    });

    //-- Close intro
    $('.btn-closeintro').on('click', function(e) {
      e.preventDefault();
      $('body').removeClass('introactive introvisible');
    });

    //-- FullScreen mode
    $('.btn-showfullscreen').on('click', function(e) {
      e.preventDefault();
      toggleFullScreen();
    });

    //-- Add body class in fullscreen mode
    $(document).on('webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange', function() {
      $('body').toggleClass('fullscreen');
    });

    //-- All colors picked by Belal
    var allcolors = [
      'rgba(245,99,106,0.8)',
      'rgba(245,163,122,0.8)',
      'rgba(128,192,227,0.8)',
      'rgba(170,242,149,0.8)',
      'rgba(209,110,246,0.8)',
      'rgba(248,236,152,0.8)',
      'rgba(136,197,48,0.8)',
      'rgba(68,135,235,0.8)',
      'rgba(255,196,37,0.8)',
      'rgba(211,65,74,0.8)'
    ];

    //-- Visual theme change
    $('.switch--theme').on('change', function() {
      $('body').toggleClass('darktheme');
    });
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

  initialize();
})(jQuery, UserStore, PollUI, PollStore);
