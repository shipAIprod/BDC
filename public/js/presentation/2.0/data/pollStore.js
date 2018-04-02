var PollStore = (function($, initPollId, links, EventM, request) {
  'use strict';
  var pollEventsManager = new EventM('poll');
  var supportedEvents = [{
      name: 'newActive',
      callback: onPollNew
    },
    {
      name: 'change',
      callback: onPollUpdate
    },
    {
      name: 'results',
      callback: onPollResults
    }
  ];
  var callbacks = {
    newActive: [],
    change: [],
    results: [],
  };
  var totalVotes = 0;
  var votes;
  var pollInfo;
  var pollId = +initPollId;
  var haveResults = false;

  /*
  * Called on startup
  */
  function initializeByAccountName(accountName) {
    if (!pollEventsManager ||
        !pollId ||
        !accountName) return;

    pollEventsManager.addFilters([accountName, pollId]);
    pollEventsManager.listen(supportedEvents);

    getPollInfo(function() {
      notifyListeners('newActive');
    });
    getResults(function() {
      haveResults = true;
      notifyListeners('results');
    }, true);
  }

  /*
  * Next/Prev poll, new active poll
  */
  function initializeByPollId(newPollId, havePollInfo) {
    console.log('initializeByPollId', pollId, newPollId, havePollInfo);
    if (!pollEventsManager ||
        !pollId ||
        !newPollId ||
        (newPollId === pollId)) return;

    haveResults = false;
    havePollInfo = havePollInfo || false;

    pollEventsManager.removeFilters([pollId]);
    pollId = newPollId;
    pollEventsManager.addFilters([pollId]);

    if(!havePollInfo) {
      getPollInfo(function() {
        notifyListeners('newActive');
      });
    }

    getResults(function() {
      haveResults = true;
      notifyListeners('results');
    }, true);
  }

  // Need to re-initialize store
  function onPollNew(data) {
    console.log('onPollNew', data);
    pollInfo = data.response;
    initializeByPollId(data.response && +data.response.id, true);
    notifyListeners(data.name);
  }

  function onPollUpdate(data) {
    console.log('onPollUpdate', data);
    if(data.response.delta) {
      parsePartialPollInfo(data.response.set);
    } else {
      parseFullPollInfo(data.response.set);
    }
    // Need to let pollUI, various charts and instructions controllers know whats up
    notifyListeners(data.name);
  }

  function onPollResults(data) {
    console.log('onPollResults', data);
    if(data.response.delta) {
      parsePartialPollResultsInfo(data.response.set);
    } else {
      parseFullPollResultsInfo(data.response.set);
    }
    notifyListeners(data.name);
  }

  function notifyListeners(eventName) {
    console.log('notifyListeners', eventName);
    if(!callbacks[eventName]) return;
    for(var i = 0; i < callbacks[eventName].length; ++i) {
      callbacks[eventName][i]();
    }
  }

  function parsePartialPollResultsInfo(votesDelta) {
    var oldTotal = totalVotes;
    var voteCounts = [];
    for(var optionId in votesDelta) {
      if(typeof votes['id' + optionId] !== 'number' ||
         isNaN(Number(votesDelta[optionId]))) continue;
      voteCounts['id' + optionId] = ((votes['id' + optionId] / 100 * oldTotal) + votesDelta[optionId]);
      totalVotes += votesDelta[optionId];
    }
    for(var option in votes) {
      if(voteCounts[option]) {
        votes[option] = Math.round(voteCounts[option] / totalVotes * 100);
      } else if(votes[option]) {
        votes[option] = Math.round(votes[option] * oldTotal / totalVotes);
      }
    }
  }

  function parseFullPollResultsInfo(latestVotes) {
    votes = latestVotes;
    var newTotal = 0;
    for(var optionId in latestVotes) {
      newTotal += latestVotes[optionId];
    }
    totalVotes = newTotal;
  }

  function parsePartialPollInfo(data) {
    if(data.poll_setting) {
      if(typeof data.poll_setting.WEBVotingEnabled === 'boolean') {
        pollInfo.poll_setting.WEBVotingEnabled = data.poll_setting.WEBVotingEnabled;
      }
    }
  }

  function parseFullPollInfo(data) {
    pollInfo = data;
  }

  function loadNext() {
    if(!links.nextPoll) return false;
    request.get({
      url: links.nextPoll + '?id=' + pollId
    }, function(err, response) {
      if(err || !response) {
        // TODO: Tell user we failed to load the poll data
        return;
      }
      initializeByPollId(+response.nextPollId);
    });
  }

  function loadPrevious() {
    if(!links.previousPoll) return false;
    request.get({
      url: links.previousPoll + '?id=' + pollId
    }, function(err, response) {
      if(err || !response) {
        // TODO: Tell user we failed to load the poll data
        return;
      }
      initializeByPollId(+response.prevPollId);
    });
  }

  // This is called when the user clicks the next/prev links
  function getPollInfo(cb) {
    if(!pollId) return cb(true);
    request.get({
      url: links.pollData
    }, function(err, response) {
      if(err || !response) {
        // TODO: Tell user we failed to load the poll data
        return cb(err || true);
      }
      pollInfo = response;
      cb(null);
    });
  }

  function getResults(cb, sum) {
    sum = sum || false;
    if(!pollId) return cb(true);
    request.get({
      url: links.pollResults,
      data: {
        id: pollId,
        sum: sum
      }
    }, function(err, data) {
      if(err || !data ||
         (sum && (isNaN(Number(data.total)) ||
          typeof data.percentages !== 'object'))
        ) return cb(err || true);
      totalVotes = data.total;
      votes = data.percentages;
      cb(null);
    });
  }

  /*
  * DbC
  * eventCallbacks:
  * [{name: '...', callback: function() {...}},...]
  */
  function register(eventCallbacks) {
    for (var i = 0; i < eventCallbacks.length; ++i) {
      if (!callbacks[eventCallbacks[i].name]) continue;
      callbacks[eventCallbacks[i].name].push(eventCallbacks[i].callback);
    }
  }

  return {
    init: initializeByAccountName,
    register: register,
    update: initializeByPollId,
    loadNext: loadNext,
    loadPrevious: loadPrevious
  };
})(jQuery, initPollId, dataLinks, EventManager, SecureRequest);