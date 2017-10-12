// JavaScript Document
$(document).ready(function($) {
  View.init();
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
        if (!pollInfo || !pollInfo.poll_setting.WEBVotingEnabled || !pollInfo.isActive) {
          $('body').removeClass('start').addClass('show-results voting-disabled');
          if (pollInfo && pollInfo.poll_questions && pollInfo.poll_questions.length) {
            $('.question p').text(pollInfo.poll_questions[0].question).show();
          }
        } else {
          init(pollInfo);
          $('.overlay-chart .head .question p').hide();
          $('body').removeClass('show-results voting-disabled').addClass('start');
        }

        setTimeout(function() {
          $('body').addClass('delayedstart');
          animateQuestions();
        }, 500);

      });
    }
  });

  //-- Show Form and Results --//
  $('.votes a').on('click', function(e) {
    e.preventDefault();

    $('.votes a').removeClass('selected');
    $(this).addClass('selected');
    $('body').addClass('show-results');

    var selectedindex = parseInt($(this).attr('data-id')) - 1;
    $('.list-resultbars li').eq(selectedindex).addClass('result-item--selected');

    animateBars();

  });

  $('.btn-backtostart').on('click', function(e) {
    e.preventDefault();

    $('.votes a').removeClass('selected');
    $('body').removeClass('show-results');

    //-- Clear values on back
    setTimeout(function() {
      $('.list-resultbars .bar').css('width', 0);
      $('.list-resultbars-noimg .result-item .value').text("0");
      $('.list-resultbars li').removeClass('result-item--selected');
    }, 700);

  });


  //-- Animate bars function
  //-- Supply data as inline data-perc attribute and run it
  function animateBars() {

    setTimeout(function() {

      $('.list-resultbars .bar').each(function() {
        var endvalue = parseInt($(this).attr('data-perc'));
        var endvalueperc = $(this).attr('data-perc') + '%';
        var bar = $(this);
        var numericvalue = bar.find('.value');

        setTimeout(function() {
          bar.animate({ 'width': endvalueperc }, 1300);

          // console.log(endvalue);

          numericvalue.animateNumber({ number: endvalue }, 1500);

        }, 350);
      });

    }, 500);

  }


});
