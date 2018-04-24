var Feedback = (function ($, PollStore) {

    var feedbacks = [
      {
        text: 'Find a location with more food options near the convention center?',
        date: '3 mins ago',
      },
      {
        text: 'This is an example of very long question which can go into multiple rows. And the font size will be adjusted. It looks like this one is really really long and not at all short. This is a short one. What now?',
        date: '5 mins ag',
      },
      {
        text: 'This is a short one. What now?',
        date: '3 mins ago',
      },
      {
        text: 'This is a short one. What now?',
        date: '3 mins ago',
      },
      {
        text: 'This is an example of long question with more than three lines of text. I have another question. What should we do with bubble colors?',
        date: '3 mins ago',
      },
      {
        text: 'I have another question. What should we do with bubble colors?',
        date: '5 mins ago',
      },
      {
        text: 'This is a short one. What now?',
        date: '3 mins ago',
      },
      {
        text: 'Find a location with more food options near the convention center?',
        date: '3 mins ago',
      },
      {
        text: 'I have another question. What should we do with bubble colors?',
        date: '5 mins ago',
      },
    ];

    function appendQuestion(selector, question) {
      var $question = $('<div class="question"></div>');
      var $questionContent = $('<div class="question__content"></div>');
      var $questionText = $('<p></p>');
      var $timestamp = $('<p class="question__timestamp"></p>');
      $questionText.text(question.text);
      $timestamp.text(question.date);
      $questionContent.append($questionText);
      $questionContent.append($timestamp);
      $question.append($questionContent);
      var result = $(selector).append($question);
    }

    function clearBlocks() {
      $('.presentation__qa').empty();
    }

    function initMultyFeedbacks() {
      clearBlocks();
      $('.presentation__qa').append($('<div class="presentation__qawall"></div>'));
      $('.presentation__qawall').append($('<div class="list-questions"></div>'));
      feedbacks.forEach(function(feedback) {
        appendQuestion('.list-questions', feedback);
      });

      $('.list-questions').packery({
        itemSelector: '.question',
        gutter: 10,
        percentPosition: true,
      });
    }

    function initSingleFeedbacks() {
      clearBlocks();
      $('.presentation__qa').append($('<div class="presentation__qasingle"></div>'));
      $('.presentation__qasingle').append('<div class="list-questions-single"></div>');
      feedbacks.forEach(function(feedback) {
        appendQuestion('.list-questions-single', feedback);
      });

      $('.list-questions-single').owlCarousel({
        singleItem: true,
        autoPlay: false,
        navigation: true,
        paginationSpeed: 800,
        slideSpeed: 800,
        rewindNav: false,
        navigationText: ['<i class="icon-arrow"></i>', '<i class="icon-arrow"></i>'],
      });
    }

    function init() {
      console.log('Feedback init');
      initMultyFeedbacks();
    }

    $('.btn-single').on('click', function(e) {
      console.log('Single clicked');
      e.preventDefault();
      initSingleFeedbacks();
    });

    $('.btn-wall').on('click', function(e) {
      console.log('Multy clicked');
      e.preventDefault();
      initMultyFeedbacks();
    });

    return {
      init: init,
    };
})(jQuery, PollStore);
