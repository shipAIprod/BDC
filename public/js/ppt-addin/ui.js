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

    // -- Nice Switch button
    if ($('input[type="checkbox"].switch').length) {
      $('input[type="checkbox"].switch').checkbox({
        toggle: true,
      });
    }

    // -- Color dots
    $('.list-colordots').each(function () {
      var list = $(this);
      var listLinks = list.find('a');

      listLinks.on('click', function (e) {
        e.preventDefault();

        listLinks.removeClass('active');
        $(this).addClass('active');
      });
    });


    // -- Toggle button group
    $('.btn-group').each(function () {
      var group = $(this);
      var groupBtns = group.find('.btn');

      groupBtns.on('click', function (e) {
        e.preventDefault();
        groupBtns.removeClass('active');
        $(this).addClass('active');
      });
    });


    // -- Reset Poll Confirmation
    $('.btn-resetpoll').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').addClass('confirmation--visible');
    });

    // -- Close Response Overlay
    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
    });

    // -- Close Response Overlay by clicking anywhere
    $('body').on('click', function (e) {
      if (!$(e.target).parents('.confirmation').length && !$(e.target).hasClass('btn-resetpoll')) {
        $('.confirmation').removeClass('confirmation--visible');
      }
    });

    // -- Animate in object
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
  }

  return {
    init: initialize,
  };
}();
