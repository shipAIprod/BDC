var Poll = function (Config, request, PageHandler, SettingsController, AddinUI, PollConfig, QaConfig) {
  'use strict';

  var polls = [];
  var token = localStorage.getItem('token');
  var name = localStorage.getItem('name');
  var containerClass = '.polls__list .polls';
  var currentPollId = null;

  function renderPoll(pollInfo) {
    var $poll = $('.template .poll').clone();
    var icon = getIconByType(pollInfo.type);
    var id = pollInfo.id;
    var type = pollInfo.type;

    $poll.find('.poll__link').data('pollid', id);
    $poll.find('.poll__link').data('type', type);
    $poll.find('.btn-add').data('pollid', id);
    $poll.find('.poll-link').data('pollid', id);
    $poll.find('.btn-resetpoll').data('pollid', id);
    $poll.find('.poll__picto').prop('src', icon.url);
    $poll.find('.poll__picto').prop('alt', icon.type);
    $poll.find('h2').text(pollInfo.poll_questions[0].question);
    $poll.find('.poll__sec').text(new Date(pollInfo.createdAt).toLocaleString());
    $poll.find('.responses__no').text(pollInfo.voteCount);

    $(containerClass).append($poll);
  }

  function initPollsEvents() {
    $('.btn-resetpoll').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').addClass('confirmation--visible');
      currentPollId = $(this).data('pollid') || localStorage.getItem('currentPollId');
    });

    $('.btn-add').on('click', function (e) {
      e.preventDefault();
      currentPollId = $(this).data('pollid');
      localStorage.setItem('currentPollId', currentPollId);
      location.href = urls.presentation + '?id=' + currentPollId;
    });

    $('.poll__link').on('click', function (e) {
      e.preventDefault();
      currentPollId = $(this).data('pollid');
      localStorage.setItem('currentPollId', currentPollId);
      var type = $(this).data('type');
      AddinUI.init();
      Config.init();
      if (type === 'poll') {
        SettingsController.init(currentPollId, function() {
          PollConfig.init();
          PageHandler.show('#poll-config');
        });
      } else {
        SettingsController.init(currentPollId, function () {
          QaConfig.init();
          PageHandler.show('#qa-config');
        });
      }
    });
  }

  function renderPolls(err, data) {
    if (!err && data && data.length) {
      polls = data;
      $(containerClass).empty();
      polls.forEach(renderPoll);
    }

    initPollsEvents();
  }

  function getPolls(cb) {
    request.get({ url: urls.pollsList }, cb);
  }

  function initializeActionHandlers() {
    $('#signout-btn').on('click', function () {
      localStorage.removeItem('token');
      localStorage.removeItem('currentPollId');
      localStorage.removeItem('name');
      localStorage.removeItem('userId');
      location.href = urls.authorizationPage;
    });

    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
      currentPollId = null;
    });

    $('.btn-reset').on('click', function (e) {
      e.preventDefault();
      currentPollId = currentPollId || localStorage.getItem('currentPollId');
      if (currentPollId) {
        Config.resetPoll(currentPollId, function () {
          getPolls(renderPolls);
          $('.confirmation').removeClass('confirmation--visible');
          currentPollId = null;
        });
      }
    });

    $('#refresh-btn').on('click', function (e) {
      e.preventDefault();
      getPolls(renderPolls);
    });
  }

  function getIconByType(type) {
    var iconInfo = {
      type: 'Poll',
      url: urls.pollIcon,
    };

    switch (type) {
      case 'wordCloud':
        iconInfo = {
          type: 'Wordcloud',
          url: urls.wordcloundIcon,
        };
        break;
      case 'qa':
        iconInfo = {
          type: 'Q&A',
          url: urls.qaIcon,
        };
        break;
    }

    return iconInfo;
  }

  function initUI() {
    $('.header__msg h1').text('Welcome, ' + name);
  }

  function initialize() {
    initializeActionHandlers();
    initUI();
    getPolls(renderPolls);
  }

  return {
    init: initialize,
  };
}(Config, SecureRequest, PageHandler, SettingsController, AddinUI, PollConfig, QaConfig);
