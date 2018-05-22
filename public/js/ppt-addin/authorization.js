// JavaScript Document
$(document).ready(function ($) {
  // -- Login form selection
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
    var listlinks = list.find('a');

    listlinks.on('click', function (e) {
      e.preventDefault();

      listlinks.removeClass('active');
      $(this).addClass('active');
    });
  });


  // -- Toggle button group
  $('.btn-group').each(function () {
    var group = $(this);
    var groupbtns = group.find('.btn');

    groupbtns.on('click', function (e) {
      e.preventDefault();
      groupbtns.removeClass('active');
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

  $('#login-form').submit(function (e) {
    e.preventDefault();
    $.ajax({
      method: 'POST',
      url: basePath + 'api/v1/auth/',
      data: JSON.stringify({
        email: $(e.target).find('[name=email]').val(),
        password: $(e.target).find('[name=password]').val(),
      }),
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      success: function(data) {
        if (data && data.token) {
          localStorage.setItem('token', data.token);
        }
      },
      error: function(err, message) {
        console.log(err, message);
      },
    });
  });

  $('#fb-button').on('click', function (e) {
    e.preventDefault();
    location.href = basePath + 'api/v1/auth/facebook?type=signin';
  });

  // -- Animate in object
  var animobjects = $('.animatedin').length;
  var currobj = 0;

  if (animobjects) {
    $('.animatedin').each(function () {
      var obj = $(this);

      //      console.log(.3 * currobj);

      setTimeout(function () {
        obj.addClass('in');

        setTimeout(function () {
          obj.addClass('stop');
        }, 300);
      }, 80 * currobj);

      currobj += 1;
    });
  }
});
