var Poll = (function() {

  function vote(data) {
    if(!voteLink) return;
    $.ajax({
      url: voteLink,
      type: 'POST',
      data: data,
      success: (response) => {
        console.log('Voted: ', response);
      },
      error: (err) => {
        console.log('Failed to vote: ', err);
      }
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

  return {
    vote: vote,
    results: getResults
  };
})();



