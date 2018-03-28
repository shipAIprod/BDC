var Store = (function(pollId) {
  pollId = pollId || null;
  var votes;
  var totalVotes;

  function RegisterForUpdates() {
    if(!pollId) return;
    var pollEventsManager = new EventManager('poll');
    if (!pollEventsManager) return;
    pollEventsManager.filter([pollId]);
    pollEventsManager.listen({
      name: 'results',
      callback: onResults
    });
  }

  function initialize() {
    //
  }

  function seedVotes() {
    sum = sum || false;
    if (!pollId) return cb(true);
    $.get(apiPath + 'api/v1/poll/vote/percentages', {
        id: pollId,
        sum: true
      })
      .done(function(data) {
        if (!data ||
          (
            sum && (isNaN(Number(data.total)) ||
              typeof data.percentages !== 'object')
          )
        ) return cb(true);
        if (sum) {
          totalVotes = data.total;
          votes = data.percentages;
        } else {
          votes = data;
        }

        cb(null, votes);
      })
      .fail(function(err) {
        cb(err);
      });
  }

  function onResults(data) {
    if (data.response.delta) {
      for (var optionId in data.response.set) {
        votes[optionId] += data.response.set[optionId];
      }
    } else {
      votes = data.response.set;
    }
  }

})(pollInfo && pollInfo.id);
