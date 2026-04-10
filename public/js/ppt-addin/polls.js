var Poll = function(Config, request, storage, Auth, UiNotification, PageHandler, SettingsController, addIn, AddinUI, PollConfig, QAConfig, WCConfig) {
  'use strict';

  var polls = [];
  var numPolls = 0;
  var pollsPerPage = 10;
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

  function renderEngagement(item) {
    var $poll = $('.template .poll').clone();
    var id, type, question, createdAt, voteCount, isActive;

    if (item.type === 'pollgroup') {
      var group = item.data || {};
      var firstPoll = (group.polls && group.polls.length) ? group.polls[0] : null;
      id = firstPoll ? firstPoll.id : null;
      type = 'pollgroup';
      question = item.label || (firstPoll && firstPoll.poll_questions && firstPoll.poll_questions[0]
        ? firstPoll.poll_questions[0].question : 'Poll Group');
      createdAt = item.dateModified;
      voteCount = group.voteCount || 0;
      isActive = false;
      var questionCount = (group.pollIds && group.pollIds.length) || (group.polls ? group.polls.length : 0);
      if (questionCount > 1) {
        question = question + ' (' + questionCount + ' questions)';
      }

      $poll.data('pollid', id);
      $poll.data('type', type);
      $poll.find('.poll__picto').prop('src', getIconByType('pollgroup').url);
      $poll.find('.poll__picto').prop('alt', 'Poll Group');
      $poll.find('h2').text(question);
      $poll.find('.poll__sec').text(createdAt ? new Date(createdAt).toLocaleString() : '');
      // Keep the reset block space so responses stay aligned with single polls.
      $poll.find('.btn-resetpoll').css({
        visibility: 'hidden',
        pointerEvents: 'none'
      });
      $poll.find('.responses__no').text(voteCount);
    } else {
      var pollData = item.data || {};
      id = pollData.id;
      type = pollData.type;
      isActive = pollData.isActive;

      $poll.data('pollid', id);
      $poll.data('type', type);
      $poll.find('.poll__picto').prop('src', getIconByType(type).url);
      $poll.find('.poll__picto').prop('alt', getIconByType(type).type);
      var engagementTitle = item.label || (pollData.poll_questions && pollData.poll_questions[0]
        ? pollData.poll_questions[0].question : '');
      $poll.find('h2').text(engagementTitle);
      $poll.find('.poll__sec').text(pollData.createdAt ? new Date(pollData.createdAt).toLocaleString() : '');

      if (type !== 'poll') {
        $poll.find('.btn-resetpoll').remove();
        $poll.find('.poll__responses').hide();
      } else {
        $poll.find('.responses__no').text(pollData.voteCount || 0);
      }
    }

    if (isActive) {
      $poll.addClass('poll-active');
    }

    $(containerClass).append($poll);
  }

  function initPollsEvents() {
    $('.btn-resetpoll').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').addClass('confirmation--visible');
      currentPollId = $(this).closest('.poll').data('pollid'); // || storage.get('currentPollId', true);
    });

    $('.btn-add-poll').on('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      currentPollId = $(this).closest('.poll').data('pollid') || currentPollId;
      if (!currentPollId) return;
      storage.set('currentPollId', currentPollId, true);
      if (googleSlidesReady()) {
        PostMessage.send({'insert': true, href: urls.serverOrigin + urls.presentation + '?id=' + currentPollId + '&ppt=1'}, 'https://docs.google.com');
      } else {
        addIn.next(urls.presentation + '?id=' + currentPollId + '&ppt=1');
      }
    });

    $('.poll__link').on('click', function(e) {
      e.preventDefault();
      currentPollId = $(this).closest('.poll').data('pollid');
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

    var items = data.data || data;
    if (!items || !items.length) {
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
    polls = items;
    polls.forEach(function(item) {
      if (item.type === 'pollgroup' || item.type === 'poll') {
        renderEngagement(item);
      } else {
        renderPoll(item);
      }
    });
    initPollsEvents();
  }

  function renderPagination(err, data) {
    if(err || !data) return;
    numPolls = (data.itemTotal !== undefined) ? data.itemTotal : (data.count || 0);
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
    $('#polls .polls__pagination').show();
  }

  function getPolls(cb) {
    request.get({
      url: urls.engagementListData
        ? urls.engagementListData + '?pageNumber=' + currentPage + '&limit=10'
        : urls.pollListData + '?page=' + currentPage + '&limit=4'
    }, cb);
  }

  function getNumPolls(cb) {
    if (urls.engagementListData) {
      request.get({
        url: urls.engagementListData + '?pageNumber=1&limit=10'
      }, cb);
    } else {
      request.get({
        url: urls.numPolls
      }, cb);
    }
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
      case 'pollgroup':
        iconInfo = {
          type: 'Poll Group',
          url: urls.pollIcon,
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
      $('.polls').css('display', 'flex');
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
