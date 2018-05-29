var Poll = function () {
  var polls = [];
  var token = localStorage.getItem('token');
  var name = localStorage.getItem('name');
  var containerClass = '.polls__list .polls';
  var currentPollId = null;

  function renderPoll(pollInfo) { // TODO: add+ button
    var $poll = $('.template .poll').clone();
    var icon = getIconByType(pollInfo.type);
    var id = pollInfo.id;

    var resetUrl = 'api/v1/poll/reset';
    var createPoll = '/poll/create'; // check

    $poll.find('.poll__picto').prop('src', basePath + icon.url);
    $poll.find('.poll__picto').prop('alt', icon.type);
    $poll.find('h2').text(pollInfo.poll_questions[0].question);
    $poll.find('.poll__sec').text(new Date(pollInfo.createdAt).toLocaleString());
    $poll.find('.responses__no').text(pollInfo.voteCount);
    $poll.find('#reset-btn').on('click', function () {
      $('.confirmation').addClass('confirmation--visible'); // confirmation window
      currentPollId = id;
    });

    $(containerClass).append($poll);
  }

  function getPolls() {
    $.ajax({
      method: 'GET',
      url: basePath + 'api/v1/poll/list',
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

  function resetPoll(pollId, disableReloadPolls) {
    disableReloadPolls = disableReloadPolls || false;
    $.ajax({
      method: 'PUT',
      url: basePath + 'api/v1/poll/reset',
      headers: { Authorization: 'Bearer ' + token },
      data: { pollId: pollId },
      success: function (data) {
        if (!disableReloadPolls) {
          getPolls();
        }
        currentPollId = null;
      },
      error: function (err) {
        console.log(err);
      },
    });
  }

  function initializeActoinHandlers() {
    $('#signout-btn').on('click', function () {
      localStorage.removeItem('token');
      location.href = basePath + 'api/v1/ppt/authorization';
    });

    $('.btn-cancelconfirmation').on('click', function (e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
      currentPollId = null;
    });

    $('.btn-reset').on('click', function (e) {
      e.preventDefault();
      if (currentPollId) {
        resetPoll(currentPollId);
        $('.confirmation').removeClass('confirmation--visible');
        currentPollId = null;
      }
    });

    $('#refresh-btn').on('click', function () {
      polls.forEach(function (poll) {
        resetPoll(poll.id, true);
      });
      getPolls();
    });
  }

  function getIconByType(type) {
    switch (type) {
      case 'wordCloud':
        return {
          type: 'Wordcloud',
          url: 'static/img/icon-polltype-wordcloud.png',
        };
      case 'qa':
        return {
          type: 'Q&A',
          url: 'static/img/icon-polltype-qa.png',
        };
      case 'poll':
        return {
          type: 'Poll',
          url: 'static/img/icon-polltype-poll.png',
        };
      default:
        return {
          type: 'Poll',
          url: 'static/img/icon-polltype-poll.png',
        };
    }
  }

  function initialize() {
    initializeActoinHandlers();

    if (token) {
      $('.header__msg h1').text('Welcome, ' + name);
      getPolls();
    } else {
      location.href = basePath + 'api/v1/ppt/authorization';
    }
  }

  return {
    init: initialize,
  };
}();
