$(document).ready(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');
});

$('.btn-signupwithemail').on('click', function(e) {
  e.preventDefault();

  $('.form-start').fadeOut(250, function() {
    $('.form-email').fadeIn(250);
  });
});

$('.btn-backtologin').on('click', function(e) {
  e.preventDefault();

  $('.form-email').fadeOut(250, function() {
    $('.form-start').fadeIn(250);
  });
});