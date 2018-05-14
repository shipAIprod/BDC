var FeedbackUI = (function($, PollS, SettingsS, WordCloudV, SingleFeedbackView, MultyFeedbacksView) {
  'use strict';

  var activeView = '';
  var newPoll = false;

  function initialize() {
    setupListeners();
    PollS.register([
      {
        name: 'newActive',
        callback: onPollNew
      },
      {
        name: 'feedback',
        callback: onPollFeedback
      }
    ]);
  }

  function tearDown() {
    WordCloudV.clear();
    SingleFeedbackView.clear();
    MultyFeedbacksView.clear();
  }

  function initUI() {
    if(activeView === 'qa') {
      SingleFeedbackView.init(PollS.feedback());
      MultyFeedbacksView.init(PollS.feedback());
      MultyFeedbacksView.show();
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

  function onPollNew() {
    newPoll = true;
  }

  function onPollFeedback() {
    activeView = PollS.type();
    initUI();
    if(activeView === 'qa') {
      MultyFeedbacksView.init(PollS.feedback());
      SingleFeedbackView.init(PollS.feedback());
    } else if(activeView === 'wordCloud') {
      $('.presentationchart--wordcloud').show();
      WordCloudV.init(newPoll ? PollS.feedback() : PollS.lastReceivedFeedback(), {
        width: $(window).height(),
        height: $(window).width(),
        reset: newPoll
      });
      newPoll = false;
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
      SingleFeedbackView.show();
    });

    $('.btn-wall').on('click', function(e) {
      console.log('Multy clicked');
      e.preventDefault();
      MultyFeedbacksView.show();
    });

    $(window).resize(onPollFeedback);
  }

  return {
    init: initialize,
    clear: tearDown,
    initUI: initUI
  };
})(jQuery, PollStore, PageSettingsStore, WordCloudView, SingleFeedbackView, MultyFeedbacksView);
