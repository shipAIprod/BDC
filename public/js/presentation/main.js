/*
  I/O File: (jQuery) event handlers (main.js)
  Data file: Data store + maintain/serve latest data (poll.ejs)
  Line chart controller: Setup + maintainence
  Pie chart controller: Setup + maintainence
  Column chart controller: Setup + maintainence
  Instructions mode controller:
  Poll Controller: start/stop, reset, edit, etc
  UI Controller: logo
*/

function setup() {
  $('input[type="checkbox"].switch').checkbox({
    toggle: true
  });

  introCountDown();
}

function setupReactivity() {
  Poll.results(function(err, data) {
    if(err) {
      return setTimeout(function() {
        setupReactivity();
      }, 500);
    }
    updateVotes(data);
    Poll.registerForUpdates({
      'newActive': routeToActivePoll,
      'change': refreshView,
      'results': updateVotes
    });
  }, true);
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

(function() {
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

  //-- Show / Hide Instructions
  $('.switch--instructions').on('change', function() {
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
  });

  //-- Switch between line / pie chart
  var piechartactive = false;
  var columnchartactive = false;

  var pie;
  var column;
  var line;

  var activechart;

  $('.btn-piechart').on('click', function(e) {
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
  });

  $('.btn-linechart').on('click', function(e) {
    $('.presentationchart--pie, .presentationchart--column, .column-votes, .pie-info, .pielegend').fadeOut(200, function() {
      $('.presentationchart--line, .line-votes, .btn-group-rich-colors').fadeIn(200);
      activechart = line;
    });
  });

  //-- Select column chart
  $('.btn-columnchart').on('click', function(e) {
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
  });

  /*-- Line Chart --*/
  if ($('.presentationchart--line').length !== 0) {
    createLine(barseries);
  }

  //-- Switch to Default theme
  $('.btn-defaulttheme').on('click', function() {
    createLine(barseries);
    //-- If column is created, update it
    if (columnchartactive) {
      createColumn(columndata);
    }
  });

  //-- Switch to Blue theme
  $('.btn-bluetheme').on('click', function() {

    createLine(barseriesBlue);
    //-- If column is created, update it
    if (columnchartactive) {
      createColumn(columndataBlue);
    }
  });

  //-- Switch to Gold theme
  $('.btn-goldtheme').on('click', function() {
    createLine(barseriesGold);
    //-- If column is created, update it
    if (columnchartactive) {
      createColumn(columndataGold);
    }
  });

  //-- Start / Stop Poll
  $('.btn-startpoll').on('click', function(e) {
    e.preventDefault();
    $('.btn-startpoll').toggleClass('alternatestate');

    if ($(this).hasClass('alternatestate')) {
      $('body').addClass('pollstopped');
    } else {
      $('body').removeClass('pollstopped');
    }
    activechart.reflow();
  });

})();
