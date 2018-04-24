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

    function appendQuestion(question) {
      var $question = $('<div class="question"></div>');
      var $questionContent = $('<div class="question__content"></div>');
      var $questionText = $('<p></p>');
      var $timestamp = $('<p class="question__timestamp"></p>');
      $questionText.text(question.text);
      $timestamp.text(question.date);
      $questionContent.append($questionText);
      $questionContent.append($timestamp);
      $question.append($questionContent);
      var result = $('.list-questions').append($question);
    }

    function init() {
      console.log('Feedback init');
      feedbacks.forEach(appendQuestion);
      $('.list-questions').packery({
        itemSelector: '.question',
        gutter: 10,
        percentPosition: true,
      });
    }

    return {
      init: init,
    };
})(jQuery, PollStore)