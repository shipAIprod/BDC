var FeedbackUI = (function($, debounce, uiNotification, PollS, SettingsS, WordCloudV, SingleFeedbackView, MultiFeedbackView, ListFeedbackView) {
  'use strict';

  var activeView = '';
  var newPoll = false;
  var singleFeedbackViewNotify = debounce(_singleFeedbackViewNotify, 10000, true);
  var debounceOnPollFeedback = debounce(_callOnPollFeedback, 700);
  var timeout;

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

  function switchQAView(view, init) {
    if (!view && init) {
      view = 'wall';
    }
    $('.presentation__qa .qa-view').addClass('hide');
    $('.presentation__qa' + view).removeClass('hide');
    $('.' + activeView + '-control .btn-group:not(.feedback-type) .btn').removeClass('active');
    $('.' + activeView + '-control .btn-group:not(.feedback-type) .btn-' + view).addClass('active');
    !init && SettingsS.set(activeView + 'Type', view);
    if (view === 'wall') {
      MultiFeedbackView.refresh();
    } else if (view === 'single') {
      SingleFeedbackView.refresh();
    } else if (view === 'list') {
    }
  }

  function switchQAFeedbackType(feedbackType, init) {
    if (!feedbackType && init) {
      feedbackType = 'all';
    }
    $('.' + activeView + '-control .feedback-type .btn').removeClass('active');
    $('.' + activeView + '-control .feedback-type .' + feedbackType).addClass('active');
    !init && SettingsS.set('qaFeedbackType', feedbackType);
  }

  function tearDown() {
    if (['poll', 'qa'].indexOf(PollS.type()) !== -1) {
      WordCloudV.clear();
    }
    if (['poll', 'wordCloud'].indexOf(PollS.type()) !== -1) {
      SingleFeedbackView.clear();
      MultiFeedbackView.clear();
      ListFeedbackView.clear();
    }
  }

  function initUI() {
    if (activeView === 'qa') {
      switchQAView(SettingsS.get(activeView + 'Type'), true);
      switchQAFeedbackType(SettingsS.get(activeView + 'FeedbackType'), true);
    }
    switchColor(SettingsS.get(activeView + 'Theme'), true);
  }

  function switchColor(newColorTheme, init) {
    newColorTheme = newColorTheme || false;
    $('body').removeClass('greentheme bwtheme goldtheme bluetheme');
    $('.' + activeView + '-control .list-colordots a').removeClass('active');
    !init && SettingsS.set(activeView + 'Theme', newColorTheme);
    if (newColorTheme) {
      $('body').addClass(newColorTheme);
      $('.' + activeView + '-control .list-colordots .btn-' + newColorTheme).addClass('active');
    } else {
      if (activeView === 'wordCloud') {
        $('.' + activeView + '-control .list-colordots .btn-mcolortheme').addClass('active');
      } else if (activeView === 'qa') {
        $('.' + activeView + '-control .list-colordots .btn-bluetheme').addClass('active');
      }
    }
  }

  function onPollNew() {
    newPoll = true;
  }

  function initQAView(init) {
    var feedbackType = SettingsS.get('qaFeedbackType') || 'all';
    var initView = newPoll || init;
    var feedback = initView ? PollS.feedback(feedbackType, true) : PollS.feedbackDiff(feedbackType);
    var qaView = SettingsS.get(activeView + 'Type') || 'wall';
    console.log('initQAView', feedbackType, qaView, initView);

    if (qaView === 'wall') {
      MultiFeedbackView.add(feedback, initView);
    } else if (qaView === 'single') {
      SingleFeedbackView.add(feedback, initView);
      if (!newPoll && !init) {
        singleFeedbackViewNotify();
      }
    } else if (qaView === 'list') {
      ListFeedbackView.init(feedback, initView);
    }
  }

  function _singleFeedbackViewNotify() {
    uiNotification.new("New feedback awaits!", {
      type: "success",
      timeout: true
    });
  }

  function _callOnPollFeedback() {
    onPollFeedback(null, true);
  }

  function initWordCloudView() {
    $('.presentationchart--wordcloud').show();
    WordCloudV.init(newPoll ? PollS.feedback() : PollS.feedbackDiff(), {
      width: $(window).width(),
      height: $(window).height(),
      reset: newPoll
    });
  }

  function onPollFeedback(event, init) {
    activeView = PollS.type();
    initUI();
    if (activeView === 'qa') {
      initQAView(init);
    } else if (activeView === 'wordCloud') {
      initWordCloudView();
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

    $('.btn-list').on('click', function(e) {
      e.preventDefault();
      switchQAView('list');
      initQAView(true);
    });

    $('.btn-single').on('click', function(e) {
      e.preventDefault();
      switchQAView('single');
      initQAView(true);
    });

    $('.btn-wall').on('click', function(e) {
      e.preventDefault();
      switchQAView('wall');
      initQAView(true);
    });

    $('.all').on('click', function(e) {
      e.preventDefault();
      switchQAFeedbackType('all');
      initQAView(true);
    });

    $('.starred').on('click', function(e) {
      e.preventDefault();
      switchQAFeedbackType('starred');
      initQAView(true);
    });

    $(window).resize(debounceOnPollFeedback);
  }

  return {
    init: initialize,
    clear: tearDown,
  };
})(jQuery, debounce, UiNotification, PollStore, PageSettingsStore, WordCloudView, SingleFeedbackView, MultiFeedbackView, ListFeedbackView);
