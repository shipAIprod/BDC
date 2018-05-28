$(document).ready(function ($) {
  var polls = [];
  var token = localStorage.getItem('token');
  var name = localStorage.getItem('name');
  var containerClass = '.polls__list .polls';

  $('.header__msg h1').text('Welcome, ' + name);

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

  function renderPoll(pollInfo) { // TODO: reset and add links
    var $poll = $('.template .poll').clone();
    var icon = getIconByType(pollInfo.type);
    var id = pollInfo.id;

    var resetUrl = 'api/v1/poll/reset'; // PUT method body {pollId: pollId}
    var createPoll = '/poll/create'; // check

    $poll.find('.poll__picto').prop('src', basePath + icon.url);
    $poll.find('.poll__picto').prop('alt', icon.type);
    $poll.find('h2').text(pollInfo.poll_questions[0].question);
    $poll.find('.poll__sec').text(new Date(pollInfo.createdAt).toLocaleString());
    $poll.find('.responses__no').text(pollInfo.voteCount);
    $poll.find('#reset-btn').on('click', function () {
      $.ajax({
        method: 'PUT',
        url: basePath + 'api/v1/poll/reset',
        headers: { Authorization: 'Bearer ' + token },
        data: { pollId: id },
        success: function (data) {
          console.log(data);
          $poll.find('.responses__no').text('0');
        },
        error: function (err) {
          console.log(err);
        },
      });
    });
    // $poll.find('.btn-text').prop('href', basePath + resetUrl); // should send put request

    $(containerClass).append($poll);
  }

  if (token) {
    $.ajax({
      method: 'GET',
      url: basePath + 'api/v1/poll/list',
      headers: { Authorization: 'Bearer ' + token },
      success: function (data) {
        console.log(data);
        if (data && data.length) {
          polls = data;
          polls.forEach(renderPoll);
        }
      },
      error: function (err) {

      },
    });
  } else {
    location.href = basePath + 'api/v1/ppt/authorization';
  }
});
