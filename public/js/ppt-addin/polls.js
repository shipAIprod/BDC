var Poll = function (Config) {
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

    $poll.find('.poll__picto').prop('src', icon.url);
    $poll.find('.poll__picto').prop('alt', icon.type);
    $poll.find('h2').text(pollInfo.poll_questions[0].question);
    $poll.find('.poll__sec').text(new Date(pollInfo.createdAt).toLocaleString());
    $poll.find('.responses__no').text(pollInfo.voteCount);
    $poll.find('#reset-btn').on('click', function () {
      $('.confirmation').addClass('confirmation--visible');
      currentPollId = id;
    });
    $poll.find('.poll__link').on('click', function (e) {
      e.preventDefault();
      var url = (type === 'poll' ? urls.pollConfig : urls.qaConfig) + '?pollId=' + id;
      location.href = url;
    });
    $poll.find('.btn-add').on('click', function (e) {
      e.preventDefault();
      location.href = urls.presentation + '?id=' + id;
    });

    $(containerClass).append($poll);
  }

  function getPolls() {
    $.ajax({
      method: 'GET',
      url: urls.pollsList,
      headers: { Authorization: 'Bearer ' + token },
      success: function (data) {
        if (data && data.length) {
          polls = data;
          $(containerClass).empty();
          polls.forEach(renderPoll);
        }
      },
      error: function (err) {
      },
    });
  }

  // function resetPoll(pollId, disableReloadPolls) {
  //   disableReloadPolls = disableReloadPolls || false;
  //   $.ajax({
  //     method: 'PUT',
  //     url: urls.resetPoll,
  //     headers: { Authorization: 'Bearer ' + token },
  //     data: { pollId: pollId },
  //     success: function (data) {
  //       if (!disableReloadPolls) {
  //         getPolls();
  //       }
  //       currentPollId = null;
  //     },
  //     error: function (err) {
  //       console.log(err);
  //     },
  //   });
  // }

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
          getPolls();
        $('.confirmation').removeClass('confirmation--visible');
        currentPollId = null;
        });
      }
    });

    $('#refresh-btn').on('click', function (e) {
      e.preventDefault();
      polls.forEach(function (poll) {
        // resetPoll(poll.id, true);
        Config.resetPoll(poll.id, function () {
          getPolls();
          currentPollId = null;
        })
      });
    });

    $('#config-btn').on('click', function (e) {
      e.preventDefault();
      var userId = localStorage.getItem('userId');
      location.href = urls.generalConfig + '?userId=' + userId;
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

    if (token) {
      $('.header__msg h1').text('Welcome, ' + name);
      getPolls();
    } else {
      location.href = urls.authorizationPage;
    }
  }

  return {
    init: initialize,
  };
}(Config);
