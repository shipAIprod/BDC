function initializeCarousel() {
  $('.list-questions-single').owlCarousel({
    singleItem: true,
    autoPlay: false,
    navigation: false,
    paginationSpeed: 800,
    slideSpeed: 800,
    rewindNav: false,
    navigationText: ['<i class="icon-arrow"></i>', '<i class="icon-arrow"></i>']
  });

  var slider = $('.list-questions-single').data('owlCarousel');

  $('.btn-qslideprev').on('click', function(e) {
    e.preventDefault();
    slider.prev();
  });

  $('.btn-qslidenext').on('click', function(e) {
    e.preventDefault();
    slider.next();
  });
}

$(document).ready(function($) {
  var carouselLoaded = false;

  /**
   * Turn Single mode on
   */
  $('.btn-single').on('click', function(e) {
    e.preventDefault();

    $('body')
      .removeClass('multi')
      .addClass('single');

    $('.presentation-qa-multi').addClass('hide');
    $('.presentation-nav, .qa-presentation-single').removeClass('hide');

    if (!carouselLoaded) {
      initializeCarousel();
      carouselLoaded = true;
    }
  });

  /**
   * Turn Multi mode on
   */
  $('.btn-multi').on('click', function(e) {
    e.preventDefault();

    $('body')
      .removeClass('single')
      .addClass('multi');

    $('.qa-presentation-single').addClass('hide');
    $('.presentation-nav, .presentation-qa-multi').addClass('hide');
  });


  /**
   * @todo everthig below this line will be replaced with dynamic data and better functions
   */
  setTimeout(function() {
    addQuestion('This is a new question. What do you think about this guys?', 'Just about now')
  }, 1500);

  setTimeout(function() {
    addQuestion('This is a new question. What do you think about this guys?', 'Just about now')
  }, 3000);


  //-- Add new answer
  function addQuestion(question, datestamp) {
    //-- Apply alternative style
    var altstyle = '';

    if(!$('.list-questions > .question:first').hasClass('question-alt')) {
      altstyle = ' question-alt';
    }

    var newquestion = '<div class="question' + altstyle + '">' +
      '<div class="question-avatar">' +
      '<div class="question-head-bubble">' +
      '<i class="icon-user"></i>' +
      '</div>' +
      '</div>' +
      '<div class="question-content">' +
      '<p>' + question + '</p>' +
      '<p class="question-timestamp">' + datestamp + '</p>' +
      '</div>' +
      '</div>';

    $(newquestion).hide().prependTo('.list-questions').slideDown();
  }

});
