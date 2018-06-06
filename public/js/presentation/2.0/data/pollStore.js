var PollStore = (function($, linkOptions, viewType, demoMode, demoData, links, EventM, UserT, request) {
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
    },
    {
      name: 'feedback',
      callback: onPollFeedback
    }
  ];
  var callbacks = {
    newActive: [],
    change: [],
    results: [],
    feedback: []
  };
  var totalVotes = 0;
  var votesRaw;
  var pollInfo;
  var pollId = null;
  var pollType = 'poll';
  var haveResults = false;
  var haveFeedback = false;
  var active = false;
  var fallBackModeH = null;
  var SettingsS = null;
  var model = {
    questionText: '',
    optionTexts: [],
    votes: [],
    feedback: {
      all: {
        latestTimestamp: 0,
        lastReceived: {
          raw: [],
          messageCache: [],
        },
        raw: [],
        messageCache: [],
      },
      starred: {
        latestTimestamp: 0,
        lastReceived: {
          raw: [],
          messageCache: [],
        },
        raw: [],
        messageCache: [],
      },
      unread: {
        latestTimestamp: 0,
        lastReceived: {
          raw: [],
          messageCache: [],
        },
        raw: [],
        messageCache: [],
      },
      archived: {
        latestTimestamp: 0,
        lastReceived: {
          raw: [],
          messageCache: [],
        },
        raw: [],
        messageCache: [],
      },
    },
  };

  function initialize(filters) {
    if (!pollEventsManager ||
        !filters) return;

    for(var i = 0; i < filters.length; ++i) {
      if(!isNaN(+filters[i])) {
        pollId = +filters[i];
        break;
      }
    }

    pollEventsManager.on('error', activateFallBackMode);
    pollEventsManager.addFilters(filters);
    pollEventsManager.listen(supportedEvents);

    populateStore();

    // Whenever we get events, we update models
    register([{
        name: 'newActive',
        callback: updatePollModel
      },
      {
        name: 'change',
        callback: updatePollModel
      },
      {
        name: 'results',
        callback: updateVotesModel
      }
    ]);
  }

  /*
   * Next/Prev poll, new active poll
   */
  function listenForNewPollId(newPollId, havePollInfo) {
    if (!pollEventsManager ||
        !newPollId ||
        (pollId && newPollId === pollId)) return false;

    haveResults = false;
    haveFeedback = false;
    active = false;
    havePollInfo = havePollInfo || false;

    pollId && pollEventsManager.removeFilters([pollId]);
    pollId = +newPollId;
    pollEventsManager.addFilters([pollId]);

    populateStore(havePollInfo);
    return true;
  }

  function populateStore(havePollInfo) {
    if(demoMode && demoData) {
      loadDemoData(demoData);
      setTimeout(function() {
        notifyListeners('newActive');
      }, 0);
      return;
    }
    var getPollSupplementaryInfo = function() {
      loadPollSettings(function() {
        pollType !== 'poll' && loadInitialFeedback(function() {
          haveFeedback = true;
          notifyListeners('feedback');
        });
        notifyListeners('newActive');
      });
    };

    if(!havePollInfo) {
      getPollInfo(function(err) {
        if(err) return;
        getPollSupplementaryInfo();
      });
    } else {
      getPollSupplementaryInfo();
    }

    updateResults(function(err) {
      if(err) return;
      haveResults = true;
      notifyListeners('results');
    }, true);
  }

  function notifyListeners(eventName) {
    if (!callbacks[eventName]) return;
    for (var i = 0; i < callbacks[eventName].length; ++i) {
      callbacks[eventName][i]({
        name: eventName
      });
    }
  }

  function activateFallBackMode(error) {
    if(fallBackModeH) return;
    fallBackModeH = setInterval(populateStore, 2000);
  }

  function deactivateFallBackMode() {
    fallBackModeH && clearInterval(fallBackModeH);
    fallBackModeH = null;
  }

  // Need to re-initialize store
  function onPollNew(data) {
    console.log('onPollNew', data);
    deactivateFallBackMode();
    if(data.response) {
      pollInfo = data.response;
      listenForNewPollId(+data.response.id, true);
      active = pollInfo.isActive || false;
      pollType = pollInfo.type || 'poll';
    } else {
      active = false;
    }
    notifyListeners(data.name);
    // Feedback is already available, let clients know
    pollType !== 'poll' && notifyListeners('feedback');
  }

  function onPollUpdate(data) {
    console.log('onPollUpdate', data);
    deactivateFallBackMode();
    if (data.response.delta) {
      parsePartialPollInfo(data.response.set);
    } else {
      parseFullPollInfo(data.response.set);
    }
    // Need to let pollUI, various charts and instructions controllers know whats up
    notifyListeners(data.name);
  }

  function onPollResults(data) {
    console.log('onPollResults', data);
    deactivateFallBackMode();
    if (data.response.delta) {
      parsePartialPollResultsInfo(data.response.set);
    } else {
      parseFullPollResultsInfo(data.response.set);
    }
    notifyListeners(data.name);
  }

  function onPollFeedback(data) {
    console.log('onPollFeedback', data);
    deactivateFallBackMode();
    if (data.response.delta) {
      parsePartialPollFeedbackInfo(data.response.set);
    } else {
      parseFullPollFeedbackInfo(data.response.set);
    }
    notifyListeners(data.name);
  }

  function parsePartialPollFeedbackInfo(feedbackDelta) {
    var changeEvents = [];
    for(var i = 0; i < feedbackDelta.length; ++i) {
      if(feedbackDelta[i].newState) {
        changeEvents = changeEvents.concat(feedbackDelta.splice(i, 1));
      }
    }
    feedbackDelta.length && processFeedback(feedbackDelta);
    changeEvents.length && changeFeedbackState(changeEvents);
  }

  function parseFullPollFeedbackInfo(feedbackData) {
    // TODO: Support in future
  }

  function parsePartialPollResultsInfo(votesDelta) {
    var oldTotal = totalVotes;
    var voteCounts = [];
    for (var optionId in votesDelta) {
      if (typeof votesRaw['id' + optionId] !== 'number' ||
        isNaN(Number(votesDelta[optionId]))) continue;
      voteCounts['id' + optionId] = ((votesRaw['id' + optionId] / 100 * oldTotal) + votesDelta[optionId]);
      totalVotes += votesDelta[optionId];
    }
    for (var option in votesRaw) {
      if (voteCounts[option]) {
        votesRaw[option] = Math.round(voteCounts[option] / totalVotes * 100);
      } else if (votesRaw[option]) {
        votesRaw[option] = Math.round(votesRaw[option] * oldTotal / totalVotes);
      }
    }
  }

  function parseFullPollResultsInfo(voteData) {
    votesRaw = voteData.percentages;
    totalVotes = voteData.total;
  }

  function parsePartialPollInfo(data) {
    if (data.poll_setting) {
      if (typeof data.poll_setting.WEBVotingEnabled === 'boolean') {
        pollInfo.poll_setting.WEBVotingEnabled = data.poll_setting.WEBVotingEnabled;
      }
    }
  }

  function parseFullPollInfo(data) {
    pollInfo = data;
    active = pollInfo.isActive || false;
    pollType = pollInfo.type || 'poll';
  }

  function isWebEnabled() {
    var webEnabled = false;
    if (pollInfo && pollInfo.poll_setting && typeof pollInfo.poll_setting.WEBVotingEnabled === 'boolean') {
      webEnabled = pollInfo.poll_setting.WEBVotingEnabled;
    }
    return webEnabled;
  }

  function isSMSEnabled() {
    var smsEnabled = false;
    if (pollInfo && pollInfo.poll_setting && typeof pollInfo.poll_setting.smsEnabled === 'boolean') {
      smsEnabled = pollInfo.poll_setting.smsEnabled;
    }
    return smsEnabled;
  }

  function isVotingEnabled() {
    return {
      web: isWebEnabled(),
      sms: isSMSEnabled()
    };
  }

  function loadNext(cb) {
    if (!links.nextPoll) return false;
    request.get({
      url: links.nextPoll + '?id=' + pollId
    }, function(err, response) {
      if (err || !response) {
        return cb(err || true);
      }
      cb(null);
      listenForNewPollId(+response.nextPollId);
    });
  }

  function loadPrevious(cb) {
    if (!links.previousPoll) return false;
    request.get({
      url: links.previousPoll + '?id=' + pollId
    }, function(err, response) {
      if (err || !response) {
        return cb(err || true);
      }
      cb(null);
      listenForNewPollId(+response.prevPollId);
    });
  }

  function loadDemoData(data) {
    pollInfo = data;
    active = pollInfo.isActive || false;
    pollType = pollInfo.type || 'poll';
  }

  // This is called when the user clicks the next/prev links
  function getPollInfo(cb) {
    if (!pollId) return cb(true);
    request.get({
      url: links.pollData,
      data: {
        id: pollId,
        viewType: viewType
      }
    }, function(err, response) {
      if (err || !response) {
        return cb(err || true);
      }
      pollInfo = response;
      active = pollInfo.isActive || false;
      pollType = pollInfo.type || 'poll';
      cb(null);
    });
  }

  function toggleActive(cb) {
    if (!pollId || !linkOptions.canStartStopPolls) return cb(true);
    request.get({
      url: active ? links.stopPoll : links.startPoll,
      data: {
        id: pollId
      }
    }, function(err, response) {
      if (err || !response) {
        return cb(err || true);
      }
      cb(null);
    });
  }

  function updateResults(cb, sum) {
    sum = sum || false;
    if (!pollId) return cb(true);
    request.get({
      url: links.pollResults,
      data: {
        id: pollId,
        sum: sum
      }
    }, function(err, data) {
      if (err || !data ||
        (sum && (isNaN(Number(data.total)) ||
          typeof data.percentages !== 'object'))
      ) return cb(err || true);
      totalVotes = data.total;
      votesRaw = data.percentages;
      cb(null);
    });
  }

  function loadInitialFeedback(cb) {
    var numRequests = 2;
    var onFeedback = function() {
      if(--numRequests > 0) return;
      cb();
    };
    getFeedbackFromDB('starred', onFeedback);
    getFeedbackFromDB('all', onFeedback);
  }

  function getFeedbackFromDB(type, cb) {
    model.feedback[type].latestTimestamp = 0;
    request.get({
      url: links.feedback,
      data: {
        state: type,
        refDateTime: model.feedback[type].latestTimestamp,
        id: pollId
      }
    }, function(err, data) {
      processFeedback(data || [], type, true);
      cb();
    });
  }

  function submitFeedback(text, cb) {
    request.post({
      url: links.submitFeedback,
      data: {
        pollId: pollId,
        message: text,
        voterId: UserT.get(pollId)
      }
    }, function(err, data) {
      cb(err);
    });
  }

  function resetPoll(cb) {
    request.put({
      url: links.resetPoll,
      data: {
        pollId: pollId
      }
    }, function(err, response) {
      if (err || !response) {
        return cb(err || true);
      }
      cb(null);
    });
  }

  function getBackgroundURL() {
    if(pollInfo && pollInfo.poll_setting &&
       pollInfo.poll_setting.WEBBackgroundURI &&
       pollInfo.poll_setting.WEBBackgroundURI !== 'none') {
      return links.staticContent + pollInfo.poll_setting.WEBBackgroundURI;
    } else {
      return "";
    }
  }

  function loadPollSettings(cb) {
    if(!SettingsS) return cb();
    SettingsS.init(cb);
  }

  function addSettingsStore(store) {
    SettingsS = store;
  }

  function updatePollModel() {
    updateQuestionModel();
    updateOptionsModel();
    updateVotesModel();
  }

  function updateQuestionModel() {
    var question = '';
    if (pollInfo && pollInfo.poll_questions && pollInfo.poll_questions.length) {
      question = pollInfo.poll_questions[0].question;
    }
    model.questionText = question;
  }

  function updateOptionsModel() {
    var optionData = [];
    if (pollInfo && pollInfo.poll_questions && pollInfo.poll_questions.length) {
      optionData = pollInfo.poll_questions[0].poll_options;
    }
    model.optionTexts = [];
    for (var i = 0; i < optionData.length; ++i) {
      model.optionTexts.push(optionData[i].optionText);
    }
  }

  function updateVotesModel() {
    if (!votesRaw) return;
    var optionData = [];
    if (pollInfo && pollInfo.poll_questions && pollInfo.poll_questions.length) {
      optionData = pollInfo.poll_questions[0].poll_options;
    }
    model.votes = [];
    for (var i = 0; i < optionData.length; ++i) {
      if (typeof votesRaw['id' + optionData[i].id] !== 'undefined') {
        model.votes.push(votesRaw['id' + optionData[i].id]);
      } else {
        model.votes.push(0);
      }
    }
  }

  function processFeedback(data, type, init) {
    type = type || 'all';
    var feedbackModel = model.feedback[type];
    feedbackModel.lastReceived.raw = [];
    if(!data.length) return;
    if(init) {
      feedbackModel.latestTimestamp = (type === 'starred') ? data[0].starredTimeStamp : data[0].receivedTimeStamp;
      feedbackModel.raw = [];
    } else {
      feedbackModel.latestTimestamp = (type === 'starred') ? data[data.length - 1].starredTimeStamp : data[data.length - 1].receivedTimeStamp;
    }
    for(var i = 0; i < data.length; ++i) {
      data[i].action = 'add';
      feedbackModel.raw[data[i].feedbackId] = data[i];
      if(!init) {
        feedbackModel.lastReceived.raw[data[i].feedbackId] = data[i];
      }
    }
    updateFeedbackCache(feedbackModel);
  }

  function updateFeedbackCache(model) {
    var id;
    model.messageCache = {};
    model.lastReceived.messageCache = {};
    for(id in model.raw) {
      if(!model.raw.hasOwnProperty(id)) continue;
      model.messageCache[id] = {
        action: model.raw[id].action,
        message: model.raw[id].message
      };
    }
    for(id in model.lastReceived.raw) {
      if(!model.lastReceived.raw.hasOwnProperty(id)) continue;
      if(model.lastReceived.raw[id].action === 'move') {
        model.lastReceived.messageCache[id] = model.lastReceived.raw[id];
      } else {
        model.lastReceived.messageCache[id] = {
          action: model.lastReceived.raw[id].action,
          message: model.lastReceived.raw[id].message
        };
      }
    }
  }

  function changeFeedbackState(feedback) {
    var oldModel;
    var newModel;
    var updatedStates = {};

    for(var i = 0; i < feedback.length; ++i) {
      if(feedback[i].oldState === 'unread') {
        feedback[i].oldState = 'all';
      }
      oldModel = model.feedback[feedback[i].oldState].raw;
      if(typeof oldModel[feedback[i].feedbackId] !== 'object') continue;
      if(feedback[i].newState !== 'removed') {
        newModel = model.feedback[feedback[i].newState];
        newModel.raw[feedback[i].feedbackId] = oldModel[feedback[i].feedbackId];
        newModel.lastReceived.raw[feedback[i].feedbackId] = feedback[i];
        updatedStates[feedback[i].newState] = true;
      }
      delete oldModel[feedback[i].feedbackId];
      updatedStates[feedback[i].oldState] = true;
    }
    for(var state in updatedStates) {
      updateFeedbackCache(model.feedback[state]);
    }
  }

  function feedbackDelta(type, raw) {
    type = type || 'all';
    raw = raw ? 'raw' : 'messageCache';
    return model.feedback[type].lastReceived[raw];
  }

  function getQuestionText() {
    return model.questionText;
  }

  function getOptions() {
    return model.optionTexts;
  }

  function getResults() {
    return model.votes;
  }

  function getFeedbackForView(type, raw) {
    type = type || 'all';
    raw = raw ? 'raw' : 'messageCache';
    return model.feedback[type][raw];
  }

  function getPollId() {
    return pollId;
  }

  function isActive() {
    return active;
  }

  function getType() {
    return pollType;
  }

  function getMode() {
    var mode = 'realtime';
    if(fallBackModeH) {
      mode = 'polling';
    }
    return mode;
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
    init: initialize,
    register: register,
    reset: resetPoll,
    loadNext: loadNext,
    loadPrevious: loadPrevious,
    question: getQuestionText,
    options: getOptions,
    results: getResults,
    addSettingsStore: addSettingsStore,
    submitFeedback: submitFeedback,
    background: getBackgroundURL,
    feedback: getFeedbackForView,
    lastReceivedFeedback: feedbackDelta,
    mediumState: isVotingEnabled,
    toggleActive: toggleActive,
    active: isActive,
    type: getType,
    id: getPollId,
    mode: getMode
  };
})(jQuery, options, viewType, demoMode, demoData, templateLinks, EventManager, UserToken, SecureRequest);
