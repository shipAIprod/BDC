(function() {
  'use strict';
})(jQuery, UserStore, PollStore, UiNotification, PollUI, FeedbackUI);
$(document).ready(function(e) {
  setTimeout(function() {
    $('.form-answer').focus();
  }, 500);

  var animobjects = $('.animatedin').length;
  var currobj = 0;

  if (animobjects !== 0) {

    $('.animatedin').each(function() {
      var obj = $(this);

      setTimeout(function() {
        obj.addClass('in');

        setTimeout(function() {
          obj.addClass('stop');
        }, 300);

      }, 80 * currobj);

      currobj += 1;
    });
  }

  $('.btn-addresponse').on('click', function(e) {
    e.preventDefault();
    $('.response-allvotes').removeClass('response-allvotes--visible');
    $('.content--responseinit').removeClass('content--altstate');

    $('.form-group--response .form-control').val("");
    $('.form-group--response .counter').text('25');

    setTimeout(function() {
      $('.form-group--response .form-control').focus();
    }, 500);

  });

  //-- Close Response Overlay
  $('.btn-closeresponseoverlay').on('click', function(e) {
    e.preventDefault();
    $('.response-overlay').removeClass('response-overlay-visible');
  });

  //-- Submit Response
  $('.btn-submitresponse').on('click', function(e) {
    e.preventDefault();

    $(this).attr('disabled', true).addClass('btn--loading');

    setTimeout(function() {
      $('.response-overlay').removeClass('response-overlay-visible');
      $('.response-confirmation').addClass('response-confirmation-visible');
    }, 1200);

    setTimeout(function() {
      $('.response-confirmation').addClass('response-confirmation-visible');
    }, 1500);


    setTimeout(function() {
      $('.response-confirmation').removeClass('response-confirmation-visible');
      $('.btn-submitresponse').removeClass('btn--loading').attr('disabled', false);

      $('.response-allvotes').addClass('response-allvotes--visible');
      $('.content--responseinit').addClass('content--altstate');
    }, 2200);

  });

  //-- Show all responses
  $('.btn-seeallresponses').on('click', function(e) {
    e.preventDefault();
    $('.response-allvotes').addClass('response-allvotes--visible');
  });

  //-- Limited number of chars in input fiedl
  $('.form-counted').each(function() {

    var charactercount = parseInt($(this).attr('data-inputlength'));
    $(this).characterCounter({
      limit: charactercount,
      onExceed: function(count) {
        //-- Add code when character limit is exceeded
        $('.form-group--response').addClass('has-error');
        $('.btn-submitresponse').addClass('disabled');
      },
      onDeceed: function(count) {
        $('.form-group--response').removeClass('has-error');
        $('.btn-submitresponse').removeClass('disabled');
      }
    });
  });

  //-- Like response
  $('.btn-likeresponse').on('click', function(e) {
    e.preventDefault();
    $(this).toggleClass('active');
  });

});
