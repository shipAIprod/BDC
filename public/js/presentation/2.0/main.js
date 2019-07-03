var Controller = (function($, options, initPollId, links, storage, ofi, UserS, PollS, SettingsS, uiNotification, PollUI, UserUI, Charts, FeedbackUI) {

  'use strict';

  var mode = 'web';
  var footerT = null;

  function initialize() {
    $('input[type="checkbox"].switch').checkbox({
      toggle: true
    });

    setupListeners();
    UserS.init(function(err) {
      var filters = [initPollId];
      if(err) {
        uiNotification.new('Failed to obtain user information.');
      } else {
        filters.push(UserS.accountName());
      }

      if(options.hash) {
        mode = 'embed';
      }

      if (storage.get('origin') === 'ppt') {
        mode = storage.get('origin');
      }

      PollS.init(filters, {
        switchOnNewPoll: mode === 'web' ? true : false
      });
      PollS.register([
        {
          name: 'newActive',
          callback: onPollNew
        }
      ]);
      PollS.addSettingsStore(PageSettingsStore);
      PollUI.init();
      UserUI.init();
      Charts.init();
      FeedbackUI.init();
    });

    ofi();
  }

  function onPollNew() {
    $('.presentationchart:not(.chart-container), .pielegend, .column-votes').hide();
    $('.list-colordots').show();
    $('.presentation__chart').removeClass('presentation__chart--scrollable hidden');
    $('.presentation__chart').css({'min-height': 'unset'});
    $('.presentation__qa').addClass('hidden');

    initUI();
    updateControlsUI(PollS.type());
    if(PollS.type() === 'poll') {
      FeedbackUI.clear();
    } else if (PollS.type() === 'qa') {
      Charts.clear();
      FeedbackUI.clear();
      $('.presentation__qa').removeClass('hidden');
      $('.presentation__chart').addClass('hidden');
    } else if(PollS.type() === 'wordCloud') {
      Charts.clear();
      FeedbackUI.clear();
    }
  }

  function updateControlsUI(pollType) {
    $('.presentation-side-body .presentation-control, .presentation__ctrlfooter .presentation-control').hide();
    $('.presentation-side-body .' + pollType + '-control, .presentation__ctrlfooter .' + pollType + '-control').show();
  }

  function introCountDown() {
    var count = 5;
    var countdown = setInterval(function() {
      $('.presentation__counter').text('0:0' + count);
      if (count === 0) {
        clearInterval(countdown);
        $('body').removeClass('introvisible');
        chartReflow();
      }
      count--;
    }, 1000);
  }

  function initUI() {
    if(SettingsS.get('darkMode') === true) {
      $('.switch--theme').prop('checked', true).checkbox('update');
      $('body').addClass('darktheme');
    } else {
      $('.switch--theme').prop('checked', false).checkbox('update');
      $('body').removeClass('darktheme');
    }
  }

  function setupListeners() {
    var onResizeFunc = 'smartresize';
    $.fn[onResizeFunc] = function(fn) {
      return fn ? this.bind('resize', debounce(fn, 200)) : this.trigger(onResizeFunc);
    };

    $(window).smartresize(function() {
      UserUI.update();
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
          !clicked.hasClass('btn-settings') &&
          !clicked.hasClass('icon-settings')) {
        $('body').removeClass('sideopen');
      }

      if (clicked.parents('.confirmation').length === 0 &&
          !clicked.hasClass('confirmation') &&
          !clicked.hasClass('btn-poll-reset')) {
        $('.confirmation').removeClass('confirmation--visible');
      }
    });

    $('.back-to-ppt-addin').on('click', function(e) {
      e.preventDefault();
      window.location.href = links.PPTAddinMainPage;

      if (googleSlidesReady()) {
        window.parent && window.parent.postMessage(
          JSON.stringify({'enable': false, href: location.href, token: localStorage.getItem('token')}),
          'https://docs.google.com'
        );
      }
    });

    //-- Show intro
    $('.btn-showintrobox').on('click', function(e) {
      e.preventDefault();
      if($('body').hasClass('introactive')) {
        closeIntroScreen();
      } else {
        $('body').addClass('introactive');
      }
    });

    //-- Close intro
    $('.btn-closeintro').on('click', function(e) {
      e.preventDefault();
      closeIntroScreen();
    });

    //-- FullScreen mode
    $('.btn-showfullscreen').on('click', function(e) {
      e.preventDefault();
      toggleFullScreen();
    });

    //-- Add body class in fullscreen mode
    $(document).on('webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange', function() {
      $('body').toggleClass('fullscreen');
      UserUI.update();
    });

    //-- Visual theme change
    $('.switch--theme').on('change', function() {
      $('body').toggleClass('darktheme');
      SettingsS.set('darkMode', $('body').hasClass('darktheme'));
    });

    $('.btn-hideshowfooter').on('click', function (e) {
      e.preventDefault();
      $('body').toggleClass('footerhidden');

      chartReflow();
    });

    // Used by charts + feedbackUI
    $('.btn-group .btn').on('click', function(e) {
      e.preventDefault();
      $(this).closest('.btn-group').find('.btn').removeClass('active');
      $(this).addClass('active');
    });

    $('.presentation__vote--dual p').fitText(3.5, {
      minFontSize: '20px',
      maxFontSize: '40px'
    });

    $('.presentation__vote--single p').fitText(2.5, {
      minFontSize: '35px',
      maxFontSize: '48px'
    });

    footerT = setTimeout(hideFooter, 2000);
    $('body').mousemove(function() {
      clearTimeout(footerT);
      footerT = setTimeout(hideFooter, 2000);
      $('body').removeClass('footerhidden');
    });
  }

  function hideFooter() {
    $('body').addClass('footerhidden');
    chartReflow();
  }

  function closeIntroScreen() {
    $('body').removeClass('introvisible introactive');
    chartReflow();
  }

  function chartReflow() {
    setTimeout(function(){
      Charts.reflow();
    }, 350);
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

  return {
    init: initialize,
    _refresh: onPollNew
  };
})(jQuery, options, initPollId, templateLinks, BrowserStorage, objectFitImages, UserStore, PollStore, PageSettingsStore, UiNotification, PollUI, UserUI, Charts, FeedbackUI);
