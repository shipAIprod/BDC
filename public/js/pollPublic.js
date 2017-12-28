$(document).ready(function(e) {
  FastClick.attach(document.body);
  $('.btn-mobilemenu').on('click', function(e) {
    e.preventDefault();
    $('body').addClass('showmenu');
  });

  $('.overlay, .btn-closemenu').on('click', function(e) {
    e.preventDefault();
    $('body').removeClass('showmenu');
  });
});