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

  function showMulty() {
    $('.presentation__qawall').removeClass('hide');
    $('.presentation__qasingle').addClass('hide');
  }

  function showSingle() {
    $('.presentation__qawall').addClass('hide');
    $('.presentation__qasingle').removeClass('hide');
  }

  function tearDown() {
    WordCloudV.clear();
    SingleFeedbackView.clear();
    MultyFeedbacksView.clear();
    $('#questions-type').addClass('hidden');
    $('#question-number').addClass('hidden');
  }

  function initUI() {
    if(activeView === 'qa') {
      isMulty ? showMulty() : showSingle();
    } else if(activeView === 'wordCloud') {
      switchColor(SettingsS.get('wordCloudTheme'), true);
    }
  }

  function switchColor(newColorTheme, init) {
    newColorTheme = newColorTheme || false;
    $('body').removeClass('greentheme bwtheme goldtheme bluetheme');
    $('.wordCloud-control .list-colordots a').removeClass('active');
    !init && SettingsS.set('wordCloudTheme', newColorTheme);
    if(newColorTheme) {
      $('body').addClass(newColorTheme);
      $('.wordCloud-control .list-colordots .btn-' + newColorTheme).addClass('active');
    } else {
      $('.wordCloud-control .list-colordots .btn-mcolortheme').addClass('active');
    }
  }

  function onPollNew() {
    newPoll = true;
  }

  function onPollFeedback() {
    activeView = PollS.type();
    initUI();
    if(activeView === 'qa') {
      var feedback = newPoll ? PollS.feedback(isAll ? 'all' : 'starred', true) : PollS.lastReceivedFeedback(true);
      SingleFeedbackView.init(feedback);
      MultyFeedbacksView.init(feedback);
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
      e.preventDefault();
      switchColor();
    });

    $('.btn-goldtheme').on('click', function(e) {
      e.preventDefault();
      switchColor('goldtheme');
    });

    $('.btn-bluetheme').on('click', function(e) {
      e.preventDefault();
      switchColor('bluetheme');
    });

    $('.btn-greentheme').on('click', function(e) {
      e.preventDefault();
      switchColor('greentheme');
    });

    $('.btn-bwtheme').on('click', function(e) {
      e.preventDefault();
      switchColor('bwtheme');
    });

    $('.btn-single').on('click', function(e) {
      e.preventDefault();

      if (isMulty) {
        showSingle();
        isMulty = false;
      }
    });

    $('.btn-wall').on('click', function(e) {
      e.preventDefault();

      if (!isMulty) {
        showMulty();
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
