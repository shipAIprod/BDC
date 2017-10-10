// JavaScript Document
$(document).ready(function($) {
  
  //-- Fast click for mobile devices
  FastClick.attach(document.body);
  
  
  //-- Preloader
  
  var canvas  = $(".preloader .line")[0],
   context = canvas.getContext("2d");
  
  context.beginPath();
  context.arc(280, 280, 260, Math.PI * 1.5, Math.PI * 1.6);
  context.strokeStyle = '#fff';
  context.lineWidth = 5;
  context.stroke();  
  
  var loader = $("body").DEPreLoad({
    
    //-- Drawing circle on load
    OnStep: function (percent) {

      $(".preloader .line").animate({opacity: 1});
      $(".preloader .percent").text(percent + "%");

      if (percent > 5) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.beginPath();
        context.arc(130, 130, 110, Math.PI * 1.5, Math.PI * (1.5 + percent / 50), false);
        context.stroke();
      }
    },
    //-- Starting the showcase when loaded
    OnComplete: function () {
      $('.preloader').fadeOut(800, function () {
        
        //-- Check if device is in portrait mode
        /*
        if($('.portraitmsg').css('display') == "flex")
        {
          // It is, wait for orientation change to start animation
          window.addEventListener("resize", function() {
            $('body').addClass('start');
            window.removeEventListener("resize");
          }, false);
        }
        else
        {
          // console.log('its landscape');
          $('body').addClass('start');
        } */
        
        $('body').addClass('start');
        
      });
    }
  });
     
  
  
  //-- Show Form and Results --//    
  
  $('.votes a').on('click', function(e){
    e.preventDefault();
    
    $('.votes a').removeClass('selected');
    $(this).addClass('selected');
    
    $('body').addClass('show-results');
    
    animateBars();
    
  });
  
  $('.btn-backtostart').on('click', function(e){
    e.preventDefault();
    
    $('.votes a').removeClass('selected');
    $('body').removeClass('show-results');
    
    //-- Clear values on back
    setTimeout(function(){
      $('.bars .bar').css('height', 0);
      $('.bars .value').text("0");
    }, 700);
    
  });
  
  
  
  //-- Animate bars function
  //-- Supply data as inline data-perc attribute and run it
  function animateBars() {
    
    setTimeout(function(){
      
      $('.bars .bar').each(function(){
        var endvalue = parseInt($(this).attr('data-perc'));
        var endvalueperc = $(this).attr('data-perc') + '%';
        var bar = $(this);
        var numericvalue = bar.find('.value');

        setTimeout(function(){
          bar.animate({'height': endvalueperc}, 1300);

          console.log(endvalue);

          numericvalue.animateNumber({number: endvalue }, 1500);

        }, 350);
      });
      
    }, 500);
    
  }


});
