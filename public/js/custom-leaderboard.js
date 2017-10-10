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
  
  
  

});
