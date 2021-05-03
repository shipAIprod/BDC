var Poll = function(Config, request, storage, Auth, UiNotification, PageHandler, SettingsController, addIn, AddinUI, PollConfig, QAConfig, WCConfig) {
  'use strict';

  var polls = [];
  var numPolls = 0;
  var pollsPerPage = 4;
  var currentPage = 1;
  var name;
  var containerClass = '.polls__list .polls';
  var currentPollId = null;

  function renderPoll(pollInfo) {
    var $poll = $('.template .poll').clone();

    if (pollInfo.isActive) {
      $poll.addClass('poll-active');
    }

    var icon = getIconByType(pollInfo.type);
    var id = pollInfo.id;
    var type = pollInfo.type;

    $poll.data('pollid', id);
    $poll.data('type', type);
    $poll.find('.poll__picto').prop('src', icon.url);
    $poll.find('.poll__picto').prop('alt', icon.type);
    $poll.find('h2').text(pollInfo.poll_questions[0].question);
    $poll.find('.poll__sec').text(new Date(pollInfo.createdAt).toLocaleString());

    if (pollInfo.type !== 'poll') {
      $poll.find('.btn-resetpoll').remove();
      $poll.find('.poll__responses').hide();
    } else {
      $poll.find('.responses__no').text(pollInfo.voteCount);
    }

    $(containerClass).append($poll);
  }

  function initPollsEvents() {
    $('.btn-resetpoll').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').addClass('confirmation--visible');
      currentPollId = $(this).closest('.poll').data('pollid'); // || storage.get('currentPollId', true);
    });

    $('.btn-add').on('click', function(e) {
      e.preventDefault();
      currentPollId = $(this).closest('.poll').data('pollid') || currentPollId;
      if (!currentPollId) return;
      storage.set('currentPollId', currentPollId, true);
      console.log('presentation', urls.presentation + '?id=' + currentPollId);
      if (googleSlidesReady()) {
        PostMessage.send({'insert': true, href: urls.serverOrigin + urls.presentation + '?id=' + currentPollId}, 'https://docs.google.com');
      } else {
        addIn.next(urls.presentation + '?id=' + currentPollId);
      }
    });

    $('.poll__link').on('click', function(e) {
      e.preventDefault();
      currentPollId = $(this).closest('.poll').data('pollid');
      console.log('set currentPollId', currentPollId, $(this).closest('.poll'), $(this).closest('.poll').data('pollid'), $(this))
      storage.set('currentPollId', currentPollId, true);
      var type = $(this).closest('.poll').data('type');
      AddinUI.init();
      Config.init();

      SettingsController.init({
        id: currentPollId,
      }, function() {
        storage.save(function(result) {
          if (type === 'poll') {
            PollConfig.init();
            PageHandler.show('#poll-config');
          } else if (type === 'qa') {
            QAConfig.init();
            PageHandler.show('#qa-config');
          } else {
            WCConfig.init();
            PageHandler.show('#wc-config');
          }
        });
      });
    });
  }

  function renderPolls(err, data) {
    $('.no-polls').hide();
    if (err || !data) {
      return UiNotification.new('Unable to refresh polls', {
        type: 'error',
        timeout: true,
      });
    }
    $(containerClass + ' .poll').remove();
    if(!data.length) {
      $('.no-polls').show();
      return UiNotification.new('You do not have any polls', {
        type: 'success',
        timeout: 'short',
      });
    }

    UiNotification.new('Refreshing polls...', {
      type: 'success',
      timeout: 'short',
      notificationType: 'transactional'
    });
    polls = data;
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
    if (numPolls >= pollsPerPage) {
      for (var i = Math.max(0, currentPage - 3); i < Math.min(currentPage + 2, Math.ceil(numPolls/pollsPerPage)); ++i) {
        pageButton = $('.template .page-button').clone();
        pageButton.find('a').text(i + 1);
        if ((i + 1) === currentPage) {
          pageButton.addClass('active');
        }
        $('.pagination .next-page').before(pageButton);
      }
    }

    $('.pagination .previous-page')[(currentPage === 1) ? 'addClass' : 'removeClass']('disabled');
    $('.pagination .next-page')[(currentPage < Math.ceil(numPolls/pollsPerPage)) ? 'removeClass' : 'addClass']('disabled');
    $('.polls__pagination').show();
  }

  function getPolls(cb) {
    request.get({
      url: urls.pollListData + '?page=' + currentPage + '&limit=4'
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
      Auth.logout();
    });

    $('.btn-cancelconfirmation').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
      currentPollId = null;
    });

    $('.btn-reset').on('click', function(e) {
      e.preventDefault();
      currentPollId = currentPollId || storage.get('currentPollId', true);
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
      if ($(this).hasClass('disabled')) {
        return;
      }
      currentPage = currentPage - 1 > 0 ? currentPage - 1 : 1;
      getPolls(renderPolls);
      getNumPolls(renderPagination);
    });

    $('.next-page').on('click', function(e) {
      e.preventDefault();
      if ($(this).hasClass('disabled')) {
        return;
      }
      currentPage = currentPage + 1 < Math.ceil(numPolls/pollsPerPage) 
        ? currentPage + 1 
        : Math.ceil(numPolls/pollsPerPage);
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
    Authentication.checkAuthorization(function(err, data) {
      if (err) return;
      $('.polls').show();
      name = storage.get('name');
      initializeActionHandlers();
      initUI();
      getPolls(renderPolls);
      getNumPolls(renderPagination);
    });
  }

  return {
    init: initialize,
  };
}(Config, SecureRequest, BrowserStorage, Authentication, UiNotification, PageHandler, SettingsController, AddIn, AddinUI, PollConfig, QAConfig, WCConfig);
