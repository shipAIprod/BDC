var Poll = function (Config, request, PageHandler, SettingsController, AddinUI, PollConfig, QaConfig) {
  'use strict';

  var polls = [];
  var token = localStorage.getItem('token');
  var name = localStorage.getItem('name');
  var containerClass = '.polls__list .polls';
  var currentPollId = null;

  function addPollActions($poll, id, type) {
    $poll.find('#reset-btn').on('click', function () {
      $('.confirmation').addClass('confirmation--visible');
      currentPollId = id;
    });

    $poll.find('.poll__link').on('click', function (e) {
      e.preventDefault();
      currentPollId = $(this).data('pollid');
      localStorage.setItem('currentPollId', currentPollId);
      if (type === 'poll') {
        SettingsController.init(currentPollId, function() {
          AddinUI.init();
          Config.init();
          PollConfig.init();
          PageHandler.show('#poll-config');
        });
      } else {
        SettingsController.init(currentPollId, function () {
          AddinUI.init();
          Config.init();
          QaConfig.init();
          PageHandler.show('#qa-config');
        });
      }
    });

    $poll.find('.btn-add').on('click', function (e) {
      e.preventDefault();
      location.href = urls.presentation + '?id=' + id;
    });
  }

  function renderPoll(pollInfo) {
    var $poll = $('.template .poll').clone();
    var icon = getIconByType(pollInfo.type);
    var id = pollInfo.id;
    var type = pollInfo.type;

    $poll.find('.poll__link').data('pollid', id);
    $poll.find('.poll__picto').prop('src', icon.url);
    $poll.find('.poll__picto').prop('alt', icon.type);
    $poll.find('h2').text(pollInfo.poll_questions[0].question);
    $poll.find('.poll__sec').text(new Date(pollInfo.createdAt).toLocaleString());
    $poll.find('.responses__no').text(pollInfo.voteCount);

    addPollActions($poll, id, type);

    $(containerClass).append($poll);
  }

  function renderPolls(err, data) {
    if (!err && data && data.length) {
      polls = data;
      $(containerClass).empty();
      polls.forEach(renderPoll);
    }
  }

  function getPolls(cb) {
    request.get({ url: urls.pollsList }, cb);
  }

  function initializeActionHandlers() {
    $('#signout-btn').on('click', function () {
      localStorage.removeItem('token');
      location.href = urls.authorizationPage;
    });

    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
      currentPollId = null;
    });

    $('.btn-reset').on('click', function (e) {
      e.preventDefault();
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
    switch (type) {
      case 'wordCloud':
        return {
          type: 'Wordcloud',
          url: urls.wordcloundIcon,
        };
      case 'qa':
        return {
          type: 'Q&A',
          url: urls.qaIcon,
        };
      case 'poll':
        return {
          type: 'Poll',
          url: urls.pollIcon,
        };
      default:
        return {
          type: 'Poll',
          url: urls.pollIcon,
        };
    }
  }

  function initialize() {
    initializeActionHandlers();

    $('.header__msg h1').text('Welcome, ' + name);
    getPolls(renderPolls);
  }

  return {
    init: initialize,
  };
}(Config, SecureRequest, PageHandler, SettingsController, AddinUI, PollConfig, QaConfig);
