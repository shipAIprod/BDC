var AddinUI = function () {
  'use strict';

  function initialize() {
    $('.btn-forgotpass').on('click', function (e) {
      e.preventDefault();
      $('.form-login').fadeOut(350, function () {
        $('.form-resetpass').fadeIn();
      });
    });

    $('.btn-backlogin').on('click', function (e) {
      e.preventDefault();
      $('.form-resetpass').fadeOut(350, function () {
        $('.form-login').fadeIn(350);
      });
    });

    $('.btn-backtologin').on('click', function (e) {
      e.preventDefault();
      $('.form-signup').fadeOut(350, function () {
        $('.form-login').fadeIn(350);
      });
    });

    if ($('input[type="checkbox"].switch').length) {
      $('input[type="checkbox"].switch').checkbox({
        toggle: true,
      });
    }

    $('.list-colordots a').on('click', function (e) {
      e.preventDefault();
      $('.list-colordots a').removeClass('active');
      $(this).addClass('active');
    });


    $('.btn-group .btn').on('click', function (e) {
      e.preventDefault();
      $(this).siblings().removeClass('active');
      $(this).addClass('active');
    });

    $('.btn-resetpoll').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').addClass('confirmation--visible');
    });

    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
    });

    $('body').on('click', function (e) {
      if (!$(e.target).parents('.confirmation').length && !$(e.target).hasClass('btn-resetpoll')) {
        $('.confirmation').removeClass('confirmation--visible');
      }
    });

    var animobjects = $('.animatedin').length;
    var currobj = 0;

    if (animobjects) {
      $('.animatedin').each(function () {
        var obj = $(this);

        setTimeout(function () {
          obj.addClass('in');

          setTimeout(function () {
            obj.addClass('stop');
          }, 300);
        }, 80 * currobj);

        currobj += 1;
      });
    }

    var logo = localStorage.getItem('logo');
    if(logo) {
      $('.logo-swift-svg').hide();
      $('.user-logo').attr('src', logo).show();
    } else {
      $('.logo-swift-svg').show();
      $('.user-logo').hide();
    }
  }

  return {
    init: initialize,
  };
}();
