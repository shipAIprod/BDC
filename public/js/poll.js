var Poll = (function() {
  var requestId = -1;

  function vote(optionId) {
    if(!voteLink) return;
    var voteObj = {
      pollId: requestId,
      id: optionId,
      userCookie: UserToken
    };
    $.ajax({
      url: voteLink,
      type: 'POST',
      data: voteObj,
      success: (response) => {
        console.log('Voted: ', response);
      },
      error: (err) => {
        console.log('Failed to vote: ', err);
      }
    });
    UserVote.submit(voteObj);
  }

  function getActivePollData(cb) {
    if(!activePollLink) return;
    $.get(activePollLink)
    .done(function(data) {
      pollInfo = data;
      cb(null);
    })
    .fail(function(err) {
      cb(err);
    });
  }

  function getResults(cb) {
    $.get(apiPath + 'api/v1/poll/vote/percentages', {
      id: requestId
    })
    .done(function(data) {
      cb(null, data);
    })
    .fail(function(err) {
      cb(err);
    });
  }

  function isNewPoll(pollId) {
    if(requestId !== pollId) {
      requestId = pollId;
      return true;
    }
    return false;
  }

  return {
    vote: vote,
    results: getResults,
    updateModel: getActivePollData,
    isNewPoll: isNewPoll
  };
})();



