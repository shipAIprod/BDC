$(document).ready(function() {
  $('body').addClass('start');
  gamification && gamification.init();
  //preloader();
  $(UIElements.submitFeedback).click(function(e) {
    e.preventDefault();

    gamification && gamification.userVote({
      pollId: PollStore.id(),
      accountName: accountName,
      answer: $(UIElements.feedbackInput).val().trim()
    }, function(err, response) {
      $('.votes-results p').css('display', 'none');
      if (response && response.success) {
        if (response.success === 'correct') {
          $('.votes-results .correct').css('display', 'block');
          $('.votes-results').fadeIn(350);
        } else {
          $('.votes-results .incorrect').css('display', 'block');
          $('.votes-results').fadeIn(350);
        }
      } else if(err && err.responseJSON &&
        err.responseJSON.error &&
        err.responseJSON.error.indexOf('already voted') !== -1) {
        if($('body').hasClass('lang-es')) {
          $('.votes-results .correct span').text('Usted ya ha votado');
        } else {
          $('.votes-results .correct span').text('You have already voted');
        }
        $('.votes-results img').hide();
        $('.votes-results .correct').css('display', 'block');
        $('.votes-results').fadeIn(350);
      }
      setTimeout(function() {
        var nextLink = PollStore.nextLink();
        if (nextLink && viewType !== 'static') {
          window.location.href = nextLink;
        }
      }, 3000);
    });
  });
});

function preloader() {
  //-- Preloader
  var canvas = $(".preloader .line")[0],
    context = canvas.getContext("2d");

  context.beginPath();
  context.arc(280, 280, 260, Math.PI * 1.5, Math.PI * 1.6);
  context.strokeStyle = '#fff';
  context.lineWidth = 5;
  context.stroke();

  var loader = $("body").DEPreLoad({
    //-- Drawing circle on load
    OnStep: function(percent) {

      $(".preloader .line").animate({ opacity: 1 });
      $(".preloader .percent").text(percent + "%");

      if (percent > 5) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.beginPath();
        context.arc(130, 130, 110, Math.PI * 1.5, Math.PI * (1.5 + percent / 50), false);
        context.stroke();
      }
    },
    //-- Starting the showcase when loaded
    OnComplete: function() {
      $('.preloader').fadeOut(800, function() {
        //
      });
    }
  });
}