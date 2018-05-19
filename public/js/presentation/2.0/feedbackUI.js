var FeedbackUI = (function($, PollS, SettingsS, WordCloudV, SingleFeedbackView, MultyFeedbacksView) {
  'use strict';

  var activeView = '';
  var newPoll = false;
  var isMulty = true;
  var isAll = true;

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
      var feedback = PollS.feedback('all', true);
      SingleFeedbackView.init(feedback);
      MultyFeedbacksView.init(feedback);
      isMulty ? MultyFeedbacksView.show() : SingleFeedbackView.show();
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
    var appendQuestion = function(question) {
      MultyFeedbacksView.append(question);
      SingleFeedbackView.append(question);
    };
    activeView = PollS.type();
    initUI();
    if(activeView === 'qa') {
      var feedbacks = newPoll ? PollS.feedback(isAll ? 'all' : 'starred', true) : PollS.lastReceivedFeedback(true);
      $('.presentation__chart').addClass('hidden');
      feedbacks.forEach(appendQuestion);
    } else if(activeView === 'wordCloud') {
      $('.presentationchart--wordcloud').show();
      WordCloudV.init(newPoll ? PollS.feedback() : PollS.lastReceivedFeedback(), {
        width: $(window).height(),
        height: $(window).width(),
        reset: newPoll
      });
    }
    newPoll = false;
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
      e.preventDefault();

      if (isMulty) {
        var feedback = PollS.feedback(isAll ? 'all' : 'starred', true);
        SingleFeedbackView.init(feedback);
        SingleFeedbackView.show();
        isMulty = false;
      }
    });

    $('.btn-wall').on('click', function(e) {
      e.preventDefault();

      if (!isMulty) {
        var feedback = PollS.feedback(isAll ? 'all' : 'starred', true);
        MultyFeedbacksView.init(feedback);
        MultyFeedbacksView.show();
        isMulty = true;
      }
    });

    $('.all').on('click', function(e) {
      if (!isAll) {
        var feedback = PollS.feedback('all', true);
        isMulty ? MultyFeedbacksView.init(feedback) : SingleFeedbackView.init(feedback);
        isAll = true;
      }
    });

    $('.starred').on('click', function(e) {
      if (isAll) {
        var feedback = PollS.feedback('starred', true);
        isMulty ? MultyFeedbacksView.init(feedback) : SingleFeedbackView.init(feedback);
        isAll = false;
      }
    });

    $(window).resize(onPollFeedback);
  }

  return {
    init: initialize,
    clear: tearDown,
    initUI: initUI
  };
})(jQuery, PollStore, PageSettingsStore, WordCloudView, SingleFeedbackView, MultyFeedbacksView);
