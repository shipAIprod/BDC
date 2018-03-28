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

var Events = (function(accountName, pollId) {
  'use strict';
  var pollEventsManager = new EventManager('poll');

  var callbacks = {
    newActive: [],
    change: [],
    results: [],
  };

  // DbC -> eventCallbacks: [{name: '...', callback: function() {...}}]
  function register(eventCallbacks) {
    for (var i = 0; i < eventCallbacks.length; ++i) {
      if (!callbacks[eventCallbacks[i].name]) continue;
      callbacks[eventCallbacks[i].name].push(eventCallbacks[i].callback);
    }
  }

  function onEvent(eventName, data) {
    for (var i = 0; i < callbacks.eventName.length; ++i) {
      callbacks.eventName[i](data);
    }
  }

  function initialize() {
    if (!pollEventsManager) return;

    var supportedEvents = [];
    for (var eventName in callbacks) {
      if (!callbacks.hasOwnProperty(eventName)) continue;
      supportedEvents.push({
        name: eventName,
        callback: function(data) {
          onEvent(eventName, data);
        }
      });
    }
    pollEventsManager.filter([accountName, pollId]);
    pollEventsManager.listen(supportedEvents);
  }

  return {
    init: initialize,
    register: register
  };
})(accountName, pollId);

var Poll = (function($, pollInfo, eventM) {
  'use strict';
  var Controller = new PollController(pollInfo);
  var callbacks = {
    newActive: [],
    change: [],
    results: [],
  };

  function initialize() {
    setupListeners();
    setupPollLinks();
    eventM.register([{
        name: 'newActive',
        callback: Controller.onPollNew
      },
      {
        name: 'change',
        callback: Controller.onPollUpdate
      },
      {
        name: 'results',
        callback: Controller.onPollResults
      }
    ]);
  }

  function setupPollLinks() {
    //
  }

  function setupListeners() {
    $('.btn-startpoll').on('click', function(e) {
      e.preventDefault();
      $('.btn-startpoll').toggleClass('alternatestate');

      if ($(this).hasClass('alternatestate')) {
        $('body').addClass('pollstopped');
      } else {
        $('body').removeClass('pollstopped');
      }
      //activechart.reflow();
    });
  }

  /*
  * DbC
  * eventCallbacks:
  * [{name: '...', callback: function() {...}},...]
  */
  function register(eventCallbacks) {
    for (var i = 0; i < eventCallbacks.length; ++i) {
      if (!callbacks[eventCallbacks[i].name]) continue;
      callbacks[eventCallbacks[i].name].push(eventCallbacks[i].callback);
    }
  }

  return {
    init: initialize,
    register: register
  };
})(jQuery, pollInfo, Events);

var Charts = (function($, pollM, pollInfo, highCharts) {
  'use strict';
  var PieChartController = new PieChart(pollInfo, highCharts);
  // var LineChartController = new PieChart();
  // var BarChartController = new PieChart();

  function initialize() {
    pollM.register([{
        name: 'change',
        callback: function(data) {
          onEvent('change', data);
        }
      },
      {
        name: 'results',
        callback: function(data) {
          onEvent('results', data);
        }
      }
    ]);
    setupListeners();
  }

  function onEvent(eventName, data) {
    if (eventName === 'change') {
      PieChartController.onPollUpdate(data);
    } else if (eventName === 'change') {
      PieChartController.onPollResults(data);
    }
  }

  function setupListeners() {
    $('.btn-defaulttheme').on('click', function() {
      //
    });

    $('.btn-bluetheme').on('click', function() {
      //
    });

    $('.btn-goldtheme').on('click', function() {
      //
    });

    $('.btn-piechart').on('click', function(e) {
      /*
      $('.presentationchart--line, .presentationchart--column, .column-votes, .btn-group-rich-colors, .line-votes').fadeOut(200, function() {
        $('.presentationchart--pie, .pie-info, .pielegend').fadeIn(200, function() {

          //-- Create pie chart if it's
          //-- created already
          if (!piechartactive) {
            createPie(piedata);
            piechartactive = true;
          } else {
            activechart = pie;
          }

        });
      });
      */
    });

    $('.btn-linechart').on('click', function(e) {
      /*
      $('.presentationchart--pie, .presentationchart--column, .column-votes, .pie-info, .pielegend').fadeOut(200, function() {
        $('.presentationchart--line, .line-votes, .btn-group-rich-colors').fadeIn(200);
        activechart = line;
      });
      */
    });

    $('.btn-columnchart').on('click', function(e) {
      /*
      $('.presentationchart--line, .presentationchart--pie, .line-votes, .pie-info, .pielegend').fadeOut(200, function() {
        $('.presentationchart--column, .column-votes, .btn-group-rich-colors').fadeIn(200, function() {

          //-- Create pie chart if it's
          //-- created already
          if (!columnchartactive) {
            createColumn(columndata);
            columnchartactive = true;
          } else {
            activechart = column;
          }

        });
      });
      */
    });
  }

  return {
    init: initialize
  };
})(jQuery, Poll, pollInfo, Highcharts);

var Embed = (function($) {

  function initialize() {
    setupClipboard();
  }

  function setupClipboard() {
    if (!$('.btn-copytoclipboard').length) return;
    var clipboard = new Clipboard('.btn-copytoclipboard');

    //-- Copy to clipboard
    $('.btn-copytoclipboard').on('click', function(e) {
      e.preventDefault();

      var message = $(this).attr('data-message');
      var $copyStatus = $('.copy-status');

      clipboard.on('success', function(e) {
        $copyStatus.find('span').text(message);
        $copyStatus.slideDown(250);
        setTimeout(function() {
          $copyStatus.slideUp(250);
        }, 2000);
        e.clearSelection();
      });
    });
  }

  return {
    init: initialize
  };
})(jQuery);

var Instructions = (function() {

  function initialize() {
    setupListeners();
  }

  function setupListeners() {
    $('.switch--instructions').on('change', function() {
      /*
      var switchitem = $(this).parents('.fs-checkbox');
      var currenttype = $('.btn-group-charttype a.active').attr('data-chart');

      if (switchitem.hasClass('fs-checkbox-checked')) {
        $('.presentationchart--line, .presentationchart--column, .presentationchart--pie, .pielegend, .column-votes').fadeOut(200, function() {
          $('.presentationchart--instructions').fadeIn(200);
        });

        $('.btn-group-charttype, .nav-tabs-chart').fadeOut(200);
      } else {
        $('.presentationchart--instructions').fadeOut(200, function() {
          $(currenttype).fadeIn();
          $('.btn-group-charttype, .nav-tabs-chart').fadeIn(200);
          if (currenttype === '.presentationchart--column') {
            $('.column-votes').fadeIn(200);
          }
          if (currenttype === '.presentationchart--pie') {
            $('.pielegend').fadeIn(200);
          }
        });
      }
      */
    });
  }

  return {
    init: initialize
  };
})();

Events.init();

// -----------------

var Controller = (function() {
  function setup() {
    $('input[type="checkbox"].switch').checkbox({
      toggle: true
    });

    introCountDown();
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


})();
