

function showHidePresentationControls() {
  var token = localStorage.getItem('token');
  if(!token) {
    if(typeof tempToken === 'undefined') {
      $('.presentation-head').remove();
    } else {
      $('.presentation-head').css('display', 'flex');
    }
    return;
  }
  /**
   * show or hide Presentation Header
   */
  $.ajax({
    url: apiPath + 'api/v1/users/me',
    type: 'GET',
    contentType: 'application/json',
    headers: {"Authorization": 'bearer ' + token},
    success: function(response) {
      if (response.id === parseInt(pollInfo.userId) ||
        pollInfo.current && response.id === parseInt(pollInfo.current.userId)) {
        $('.presentation-head').css('display', 'flex');
      }
    },
    error: function(err) {
      if (err.status === 401) {
        localStorage.removeItem('token');
        $('.presentation-head').remove();
      }
    }
  });
}

/**
 * Switch to full-screen mode
 */
function toggleFullScreen() {
  if (!document.fullscreenElement &&
    !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement ) {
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

/**
 * Add body class in fullscreen mode
 */
$(document).on('webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange', function() {
  $('body').toggleClass('fullscreen');
});

$(document).ready(function($) {
  /**
   * FullScreen more
   */
  $('.btn-fullscreen').on('click', function(e) {
    e.preventDefault();
    toggleFullScreen();
  });

  showHidePresentationControls();

  /**
   * Visual theme change
   */
  $('.switch-theme').on('change', function() {
    $('body').toggleClass('dark-theme');
  });

  /**
   * Nice Switch button
   */
  $('input[type="checkbox"].switch').checkbox({
    toggle: true
  });

  /**
   * Toggleable buttons
   */
  $('.btn-toggle').on('click', function(e) {
    e.preventDefault();
    $(this).toggleClass('alternatestate');
  });

  /**
   * Toggle button group
   */
  $('.btn-group').each(function() {
    var groupButtons = $(this).find('.btn');
    groupButtons.on('click', function(e) {
      e.preventDefault();
      groupButtons.removeClass('active');
      $(this).addClass('active');
    });
  });
});


