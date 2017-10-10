// JavaScript Document
$(document).ready(function($) {
  
  $('body').addClass('start');
  
  
  /* Start Animation after short delay */
  setTimeout(function(){
    animateBars();
  }, 500);
  
  
  /* Delay between bar animations */
  var delay = 500;
  
  function animateBars(){
    
    
     /* Show bars one after another */
    $('.bar').each(function(index){

      var currentitem = $(this);

      setTimeout(function(){
        currentitem.addClass('active');
      }, delay * index);

    });
  }
  
  
  /* Delay to show the best result */
  var delaybest = 4000;
  
  /* Show the best result */
  setTimeout(function(){
    showBest();
  }, delaybest);
  
  function showBest(){
    
    $('.bar-best').addClass('active-best');
  }
  
  

});
