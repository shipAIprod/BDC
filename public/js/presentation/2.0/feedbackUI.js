var FeedbackUI = (function($, PollS, SettingsS, WordCloudV) {
  'use strict';

  var activeView = '';

  function initialize() {
    setupListeners();
    PollS.register([
      {
        name: 'feedback',
        callback: onPollFeedback
      }
    ]);
  }

  function tearDown() {
    WordCloudV.clear();
  }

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

  function initMultyFeedbacks(feedbacks) {
    $('.presentation__qawall').empty();
    $('.presentation__qawall').append('<div class="list-questions"></div>');

    feedbacks.forEach(function(feedback) {
      appendQuestion('.list-questions', feedback);
    });

    $('.list-questions').packery({
      itemSelector: '.question',
      gutter: 10,
      percentPosition: true,
    });
  }

  function initSingleFeedbacks(feedbacks) {
    $('.presentation__qasingle').empty();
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

  function showMulty() {
    $('.presentation__qawall').removeClass('hide');
    $('.presentation__qasingle').addClass('hide');
  }

  function showSingle() {
    $('.presentation__qawall').addClass('hide');
    $('.presentation__qasingle').removeClass('hide');
  }

  function initUI() {
    if(activeView === 'qa') {
      initMultyFeedbacks(PollS.feedback());
      initSingleFeedbacks(PollS.feedback());
      showMulty();
    } else if(activeView === 'wordCloud') {
      switchColor(SettingsS.get('wordCloudTheme'), true);
    }
  }

  function switchColor(newColorTheme, init) {
    newColorTheme = newColorTheme || false;
    $('body').removeClass('greentheme bwtheme goldtheme bluetheme');
    if(newColorTheme) {
      $('body').addClass(newColorTheme);
    }
    init && SettingsS.set('wordCloudTheme', newColorTheme);
  }

  function onPollFeedback() {
    activeView = PollS.type();
    initUI();
    if(activeView === 'qa') {
      initMultyFeedbacks(PollS.feedback());
      initSingleFeedbacks(PollS.feedback());
    } else if(activeView === 'wordCloud') {
      $('.presentationchart--wordcloud').show();
      WordCloudV.init(PollS.feedback(), {
        width: $(window).height(),
        height: $(window).width()
      });
    }
  }

  function setupListeners() {
    $('.btn-mcolortheme').on('click', function(e) {
      switchColor();
    });

    $('.btn-goldtheme').on('click', function(e) {
      switchColor('goldtheme');
    });

    $('.btn-bluetheme').on('click', function(e) {
      switchColor('bluetheme');
    });

    $('.btn-greentheme').on('click', function(e) {
      switchColor('greentheme');
    });

    $('.btn-bwtheme').on('click', function(e) {
      switchColor('bwtheme');
    });

    $('.btn-single').on('click', function(e) {
      console.log('Single clicked');
      e.preventDefault();
      showSingle();
    });

    $('.btn-wall').on('click', function(e) {
      console.log('Multy clicked');
      e.preventDefault();
      showMulty();
    });

    $(window).resize(onPollFeedback);
  }

  return {
    init: initialize,
    clear: tearDown,
    initUI: initUI
  };
})(jQuery, PollStore, PageSettingsStore, WordCloudView);