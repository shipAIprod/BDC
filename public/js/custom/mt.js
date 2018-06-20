// JavaScript Document
$(document).ready(function($) {
  //-- Fast click for mobile devices
  FastClick.attach(document.body);
  $('body').addClass('start');

  /* Delay to start and between animation  */
  var delaystart = 500;
  var delaybetween = 300;

  /* Start Animation after short delay */
  setTimeout(function() {
    animateQuestions();
  }, delaystart);

  function animateQuestions() {
    /* Show bars one after another */
    $('.vote').each(function(index) {
      var currentitem = $(this);
      setTimeout(function() {
        currentitem.addClass('active');
      }, delaybetween * index);

    });
  }

  //-- Show Form and Results --//
  $('.btn-prize').on('click', function(e) {
    e.preventDefault();
    $('body').addClass('show-prize');
  });

  $('.btn-rules').on('click', function(e) {
    e.preventDefault();
    $('body').addClass('show-rules');
  });

  $('.btn-closeoverlay').on('click', function(e) {
    e.preventDefault();

    $('body').removeClass('show-prize show-rules');

  });

  //-- Show correct / incorrect answer
  $('.votes-qa a').on('click', function(e) {
    e.preventDefault();

    $('.votes-qa a').removeClass('active');
    $(this).addClass('active');

    $('.votes-results p').css('display', 'none');
    var correctanswer = $(this).attr('data-correct');

    if (correctanswer === 'correct') {
      $('.votes-results .correct').css('display', 'block');
      $('.votes-results').fadeIn(350);
    } else {
      $('.votes-results .incorrect').css('display', 'block');
      $('.votes-results').fadeIn(350);
    }
  });

  $('.boothlinks .btn').on('click', function(e) {
    e.preventDefault();
    $(this).addClass('disabled');
  });
});