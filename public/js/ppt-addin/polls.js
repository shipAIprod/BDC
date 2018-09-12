var Poll = function(Config, request, PageHandler, SettingsController, AddinUI, PollConfig, QAConfig, WCConfig, UiNotification) {
  'use strict';

  var polls = [];
  var numPolls = 0;
  var pollsPerPage = 4;
  var currentPage = 1;
  var numPages = 5;
  var token = localStorage.getItem('token');
  var name = localStorage.getItem('name');
  var containerClass = '.polls__list .polls';
  var currentPollId = null;

  function renderPoll(pollInfo) {
    var $poll = $('.template .poll').clone();
    var icon = getIconByType(pollInfo.type);
    var id = pollInfo.id;
    var type = pollInfo.type;

    $poll.data('pollid', id);
    $poll.data('type', type);
    $poll.find('.poll__picto').prop('src', icon.url);
    $poll.find('.poll__picto').prop('alt', icon.type);
    $poll.find('h2').text(pollInfo.poll_questions[0].question);
    $poll.find('.poll__sec').text(new Date(pollInfo.createdAt).toLocaleString());
    $poll.find('.responses__no').text(pollInfo.voteCount);

    if (pollInfo.type !== 'poll') {
      $poll.find('.btn-resetpoll').remove();
    }

    $(containerClass).append($poll);
  }

  function initPollsEvents() {
    $('.btn-resetpoll').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').addClass('confirmation--visible');
      currentPollId = $(this).closest('.poll').data('pollid'); // || localStorage.getItem('currentPollId');
    });

    $('.btn-add').on('click', function(e) {
      e.preventDefault();
      currentPollId = $(this).closest('.poll').data('pollid') || currentPollId;
      localStorage.setItem('currentPollId', currentPollId);
      location.href = urls.presentation + '?id=' + currentPollId;
    });

    $('.poll__link').on('click', function(e) {
      e.preventDefault();
      currentPollId = $(this).closest('.poll').data('pollid');
      localStorage.setItem('currentPollId', currentPollId);
      var type = $(this).closest('.poll').data('type');
      AddinUI.init();
      Config.init();
      if (type === 'poll') {
        SettingsController.init({
          id: currentPollId,
          idType: 'poll'
        }, function() {
          PollConfig.init();
          PageHandler.show('#poll-config');
        });
      } else if (type === 'qa') {
        SettingsController.init({
          id: currentPollId,
          idType: 'poll'
        }, function() {
          QAConfig.init();
          PageHandler.show('#qa-config');
        });
      } else {
        SettingsController.init({
          id: currentPollId,
          idType: 'poll'
        }, function() {
          WCConfig.init();
          PageHandler.show('#wc-config');
        });
      }
    });
  }

  function renderPolls(err, data) {
    if (err || !data || !data.length) {
      return UiNotification.new('Unable to refresh polls', {
        type: 'error',
        timeout: true,
      });
    } else {
      UiNotification.new('Refreshing polls..', {
        type: 'success',
        timeout: 'short',
      });
    }
    polls = data;
    $(containerClass).empty();
    polls.forEach(renderPoll);

    initPollsEvents();
  }

  function renderPagination(err, data) {
    if(err || !data) return;
    numPolls = data.count || 0;
    if(!numPolls) {
      return $('.polls__pagination').hide();
    }

    var pageButton;
    $('.pagination .page-button').remove();
    if(numPolls >= pollsPerPage) {
      for(var i = Math.max(0, currentPage - 3); i < Math.min(currentPage + 2, Math.ceil(numPolls/pollsPerPage)); ++i) {
        pageButton = $('.template .page-button').clone();
        pageButton.find('a').text(i + 1);
        if((i + 1) === currentPage) {
          pageButton.addClass('active');
        }
        $('.pagination .next-page').before(pageButton);
      }
    }
    $('.polls__pagination').show();
  }

  function getPolls(cb) {
    request.get({
      url: urls.pollsList + '?page=' + currentPage + '&limit=4'
    }, cb);
  }

  function getNumPolls(cb) {
    request.get({
      url: urls.numPolls
    }, cb);
  }

  function initializeActionHandlers() {
    $('#signout-btn').on('click', function(e) {
      e.preventDefault();
      localStorage.removeItem('token');
      localStorage.removeItem('currentPollId');
      localStorage.removeItem('name');
      localStorage.removeItem('userId');
      localStorage.removeItem('logo');
      location.href = urls.authorizationPage;
    });

    $('.btn-cancelconfirmation').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
      currentPollId = null;
    });

    $('.btn-reset').on('click', function(e) {
      e.preventDefault();
      currentPollId = currentPollId || localStorage.getItem('currentPollId');
      if (currentPollId) {
        Config.resetPoll(currentPollId, function() {
          getPolls(renderPolls);
          $('.confirmation').removeClass('confirmation--visible');
          currentPollId = null;
        });
      }
    });

    $('#refresh-btn').on('click', function(e) {
      e.preventDefault();
      getPolls(renderPolls);
      getNumPolls(renderPagination);
    });

    $('.previous-page').on('click', function(e) {
      e.preventDefault();
      currentPage = currentPage - 1 > 0 ? currentPage - 1 : 1;
      getPolls(renderPolls);
      getNumPolls(renderPagination);
    });

    $('.next-page').on('click', function(e) {
      e.preventDefault();
      currentPage = currentPage + 1 < Math.ceil(numPolls/pollsPerPage) ? currentPage + 1 : Math.ceil(numPolls/pollsPerPage);
      getPolls(renderPolls);
      getNumPolls(renderPagination);
    });

    $('.polls__pagination').on('click', '.page-button', function(e) {
      e.preventDefault();
      currentPage = +$(this).find('a').text();
      getPolls(renderPolls);
      getNumPolls(renderPagination);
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
    getNumPolls(renderPagination);
  }

  return {
    init: initialize,
  };
}(Config, SecureRequest, PageHandler, SettingsController, AddinUI, PollConfig, QAConfig, WCConfig, UiNotification);
