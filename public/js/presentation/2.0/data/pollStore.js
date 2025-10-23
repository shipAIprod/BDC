var PollStore = (function($, linkOptions, viewType, demoMode, links, EventM, UserT, request, QRCode) {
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
    feedback: [],
    featureChange: [],
  };
  var totalVotes = 0;
  var votesByOptionId = {};
  var pollInfo;
  var pollId = null;
  var accountName = null;
  var pollType = 'poll';
  var haveResults = false;
  var haveFeedback = false;
  var active = false;
  var fallBackModeH = null;
  var SettingsS = null;
  var switchOnNewPoll = true;
  var model = {
    questionText: '',
    optionTexts: [],
    votes: [],
    feedback: {
      all: {
        latestTimestamp: 0,
        diff: {},
        raw: {},
        messageCache: {},
      },
      starred: {
        latestTimestamp: 0,
        diff: {},
        raw: {},
        messageCache: {},
      }
    },
  };

  function initialize(filters, options) {
    if (!pollEventsManager ||
      !filters) return;

    for (var i = 0; i < filters.length; ++i) {
      if (!isNaN(+filters[i])) {
        pollId = +filters[i];
      } else {
        accountName = filters[i];
      }
    }

    parseOptions(options);

    pollEventsManager.on('reconnect', populateStore);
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

  function hasSettings() {
    return (pollInfo || {}).poll_setting;
  }

  function parseOptions(options) {
    for (var option in options) {
      if (!options.hasOwnProperty(option)) continue;
      if (option === 'switchOnNewPoll' &&
        typeof options[option] === 'boolean') {
        switchOnNewPoll = options[option];
      }
    }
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
    if (demoMode && demoData) {
      loadDemoData(demoData);
      return setTimeout(function() {
        notifyListeners('newActive');
      }, 0);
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

    if (!havePollInfo) {
      setPollInfo(function(err) {
        if (err) {
          return setTimeout(function() {
            notifyListeners('newActive');
          }, 0);
        }
        getPollSupplementaryInfo();
      });
    } else {
      getPollSupplementaryInfo();
    }

    updateResults(function(err) {
      if (err) return;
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

  // Need to re-initialize store
  function onPollNew(data) {
    if (data && switchOnNewPoll) {
      listenForNewPollId(+data.id, true);
      active = data.isActive || false;
      pollType = data.type || 'poll';
    }
    if (!data.id) {
      active = false;
    }
    notifyListeners('newActive');
    // Feedback is already available, let clients know
    pollType !== 'poll' && notifyListeners('feedback');
  }

  function onPollUpdate(data) {
    console.log('onPollUpdate', data);
    if (data.delta) {
      parsePartialPollInfo(data.set);
    } else {
      parseFullPollInfo(data.set);
    }
    // Need to let pollUI, various charts and instructions controllers know whats up
    notifyListeners('change');
    QRCode.showQR(isWebEnabled());
  }

  function onPollResults(data) {
    console.log('onPollResults', data);
    if (data.delta) {
      parsePartialPollResultsInfo(data.set);
    } else {
      parseFullPollResultsInfo(data.set);
    }
    notifyListeners('results');
  }

  function onPollFeedback(data) {
    console.log('onPollFeedback', JSON.stringify(data));
    if (data.delta) {
      parsePartialPollFeedbackInfo(data.set);
    } else {
      parseFullPollFeedbackInfo(data.set);
    }
    notifyListeners('feedback');
  }

  function parsePartialPollFeedbackInfo(feedbackDelta) {
    var changeEvents = [];
    for (var i = 0; i < feedbackDelta.length; ++i) {
      if (feedbackDelta[i].newState) {
        changeEvents = changeEvents.concat(feedbackDelta.splice(i--, 1));
      }
    }
    clearFeedbackDiffs();
    feedbackDelta.length && processFeedback(feedbackDelta);
    changeEvents.length && changeFeedbackState(changeEvents);
  }

  function parseFullPollFeedbackInfo(feedbackData) {
    // TODO: Support in future
  }

  function clearFeedbackDiffs() {
    for (var filter in model.feedback) {
      if (!model.feedback.hasOwnProperty(filter)) continue;
      model.feedback[filter].diff = {};
    }
  }

  function computeDisplayPercentages() {
    let runningTotal = 0;
    let previousValue = 0;
    Object.entries(votesByOptionId).map(([id, option]) => {
      runningTotal += option.percentage;
      option.displayPercent = Math.round(runningTotal);
    });
    Object.entries(votesByOptionId).map(([id, option]) => {
      runningTotal = option.displayPercent;
      option.displayPercent -= previousValue;
      previousValue = runningTotal;
    });
  }

  function parsePartialPollResultsInfo(votesDelta) {
    // Handle ranking polls differently - they use scores instead of percentages
    if (pollType === 'ranking') {
      console.log('🔥 RANKING POLL: Processing ranking poll results:', votesDelta);
      for (const optionId in votesDelta) {
        Object.entries(votesByOptionId).map(([id, option]) => {
          if (id === 'id' + optionId) {
            // For ranking polls, update the score directly
            option.score = votesDelta[optionId];
            option.percentage = votesDelta[optionId]; // Use score as percentage for display
            console.log('🔥 RANKING POLL: Updated option', optionId, 'with score:', votesDelta[optionId]);
          }
        });
      }
      // Update the model for charts to reflect the new scores
      updateVotesModel();
      return;
    }

    // Regular poll processing (percentage-based)
    for (const optionId in votesDelta) {
      Object.entries(votesByOptionId).map(([id, option]) => {
        if (id === 'id' + optionId) {
          option.percentage = ((option.percentage * totalVotes / 100) + votesDelta[optionId]) /
            (totalVotes + votesDelta[optionId]) * 100;
          totalVotes += votesDelta[optionId];
        }
      });
      Object.entries(votesByOptionId).map(([id, option]) => {
        if (id !== 'id' + optionId) {
          option.percentage = (option.percentage * (totalVotes - votesDelta[optionId]) / 100) / (totalVotes) * 100;
        }
      });
    }

    computeDisplayPercentages();
  }

  function parseFullPollResultsInfo(voteData) {
    setInitialVotes(voteData);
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
    if (hasSettings() && typeof pollInfo.poll_setting.WEBVotingEnabled === 'boolean') {
      webEnabled = pollInfo.poll_setting.WEBVotingEnabled;
    }
    return webEnabled;
  }

  function isSMSEnabled() {
    var smsEnabled = false;
    if (hasSettings() && typeof pollInfo.poll_setting.smsEnabled === 'boolean') {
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

  function isVoteable() {
    return isWebEnabled() && (viewType === 'dynamic' ? (pollInfo || {}).isActive : true);
  }

  function loadNext(cb) {
    if (!links.nextPoll) return false;
    request.get({
      url: links.nextPoll + '?id=' + pollId
    }, function(err, response) {
      if (err || !response) {
        return cb(err || true);
      }
      listenForNewPollId(+response.nextPollId);
      cb(null);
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
      listenForNewPollId(+response.prevPollId);
      cb(null);
    });
  }

  function loadDemoData(data) {
    pollInfo = data;
    active = pollInfo.isActive || false;
    pollType = pollInfo.type || 'poll';
  }

  //@todo review this / move to SLS
  // This is called when the user clicks the next/prev links
  function setPollInfo(cb) {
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
      QRCode.showQR(isWebEnabled());
      cb(null);
    });
  }

  function getPollInfo() {
    return pollInfo;
  }

  function getActivePollByAccountName(accountName, cb) {
    request.get({
      url: links.getActivePoll + accountName
    }, function(error, response) {
      cb(error, response);
    });
  }

  function toggleActive(cb, force) {
    force = force || false;
    if (!pollId || !linkOptions.canStartStopPolls) return cb(true);
    request.get({
      url: (!active || force) ? links.startPoll : links.stopPoll,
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
      setInitialVotes(data);
      cb(null);
    });
  }

  function setInitialVotes(data) {
    totalVotes = data.total;
    votesByOptionId = {};

    console.log('🔥 SET INITIAL VOTES: Poll type:', pollType);
    console.log('🔥 SET INITIAL VOTES: Data:', data);

    // Handle ranking polls differently - they use scores instead of percentages
    if (pollType === 'ranking') {
      console.log('🔥 RANKING POLL: Setting initial votes for ranking poll:', data);
      for(var option in data.percentages) {
        votesByOptionId[option] = {
          count: data.percentages[option], // For ranking polls, this is the score
          percentage: data.percentages[option], // Use score as percentage for display
          score: data.percentages[option] // Store the actual score
        };
      }
    } else {
      // Regular poll processing
      for(var option in data.percentages) {
        votesByOptionId[option] = {
          count: Math.round(data.percentages[option] / 100 * totalVotes),
          percentage: data.percentages[option]
        };
      }
    }
  }

  function loadInitialFeedback(cb) {
    getFeedbackFromDB('all', cb);
  }

  function getFeedbackFromDB(type, cb) {
    model.feedback[type].latestTimestamp = 0;
    request.get({
      url: links.feedback,
      data: {
        refDateTime: model.feedback[type].latestTimestamp,
        checkModeration: true,
        id: pollId
      }
    }, function(err, data) {
      model.feedback[type].diff = {};
      processFeedback(data || [], type, true);
      cb();
    });
  }

  function submitFeedback(params, cb) {
    request.post({
      url: links.submitFeedback,
      data: {
        pollId: pollId,
        message: params.text,
        recaptchaToken: params.recaptchaToken,
        voterId: UserT.get(pollId)
      }
    }, function(err, data) {
      cb(err);
    });
  }

  function vote(params, cb) {
    if(!isNaN(params.optionIndex)) {
      params.optionId = getOptionId(params.optionIndex);
    }
    request.post({
      url: links.submitVote,
      data: {
        pollId: pollId,
        id: params.optionId,
        userCookie: UserT.get(pollId),
        accountName: accountName,
        count: params.count || 1,
        recaptchaToken: params.recaptchaToken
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
    var backgroundURL = '';
    if (hasSettings() &&
      pollInfo.poll_setting.WEBBackgroundURI &&
      pollInfo.poll_setting.WEBBackgroundURI !== 'none') {
      backgroundURL = pollInfo.poll_setting.WEBBackgroundURI;
    }
    if (backgroundURL.length && backgroundURL.indexOf('http') === -1) {
      backgroundURL = links.staticContent + backgroundURL;
    }
    return backgroundURL;
  }

  function getCorrectAnswer(type) {
    type = type || 'option';
    if (!pollInfo || !pollInfo.poll_setting) return false;
    if (type === 'option') {
      return pollInfo.poll_setting.WEBCorrectOptionId;
    } else {
      return pollInfo.poll_setting.WEBCorrectAnswerText;
    }
  }

  function loadPollSettings(cb) {
    if (!SettingsS) return cb();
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
    var optionData = [];
    if (pollInfo && pollInfo.poll_questions && pollInfo.poll_questions.length) {
      optionData = pollInfo.poll_questions[0].poll_options;
    }
    model.votes = [];
    for (var i = 0; i < optionData.length; ++i) {
      if (typeof votesByOptionId['id' + optionData[i].id] !== 'undefined') {
        // For ranking polls, use the score; for regular polls, use displayPercent or percentage
        if (pollType === 'ranking' && votesByOptionId['id' + optionData[i].id].score !== undefined) {
          model.votes.push(votesByOptionId['id' + optionData[i].id].score);
        } else {
          model.votes.push(votesByOptionId['id' + optionData[i].id].displayPercent || votesByOptionId['id' + optionData[i].id].percentage);
        }
      } else {
        model.votes.push(0);
      }
    }
    console.log('🔥 UPDATE VOTES MODEL: Poll type:', pollType, 'Model votes:', model.votes);
  }

  function processFeedback(data, type, init) {
    const isFeatureChanged = data.some((item) => item.action === 'featureChange');

    if (pollType !== 'poll' && isFeatureChanged) {
      loadInitialFeedback(() => notifyListeners('featureChange'));
      return;
    }

    type = type || 'all';
    var feedbackModel = model.feedback[type];
    if (init) {
      feedbackModel.raw = {};
    }

    if (data.length) {
      if (init) {
        feedbackModel.latestTimestamp = (type === 'starred') ? data[0].starredTimeStamp : data[0].receivedTimeStamp;
      } else {
        feedbackModel.latestTimestamp = (type === 'starred') ? data[data.length - 1].starredTimeStamp : data[data.length - 1].receivedTimeStamp;
      }
      for (var i = 0; i < data.length; ++i) {
        if (data[i].state !== 'profane') {
          feedbackModel.raw[data[i].feedbackId] = data[i];
          if (!init) {
            feedbackModel.diff[data[i].feedbackId] = data[i];
            feedbackModel.diff[data[i].feedbackId].action = 'add';
          }
        }
      }
    }
    updateFeedbackCache(feedbackModel);
  }

  function updateFeedbackCache(model) {
    var feedbackId;
    model.messageCache = {};
    for (feedbackId in model.raw) {
      if (!model.raw.hasOwnProperty(feedbackId)) continue;
      model.messageCache[feedbackId] = model.raw[feedbackId].message;
    }
  }

  function changeFeedbackState(feedback) {
    var oldModel;
    var newModel;
    var updatedStates = {};
    var removeFrom = [];
    var filter;

    for (var i = 0; i < feedback.length; ++i) {
      if (['unread'].indexOf(feedback[i].oldState) !== -1) {
        feedback[i].oldState = 'all';
      }
      if (['unread'].indexOf(feedback[i].newState) !== -1) {
        feedback[i].newState = 'all';
      }
      if (['archived'].indexOf(feedback[i].newState) !== -1) {
        feedback[i].newState = 'removed';
      }

      oldModel = model.feedback[feedback[i].oldState];
      if (typeof oldModel.raw[feedback[i].feedbackId] !== 'object') continue;

      if (['removed', 'all'].indexOf(feedback[i].newState) === -1) {
        newModel = model.feedback[feedback[i].newState];
        newModel.raw[feedback[i].feedbackId] = oldModel.raw[feedback[i].feedbackId];
        newModel.diff[feedback[i].feedbackId] = newModel.raw[feedback[i].feedbackId];
        newModel.diff[feedback[i].feedbackId].action = 'add';
        updatedStates[feedback[i].newState] = true;
      }
      removeFrom = {};
      if (feedback[i].newState === 'removed') {
        for (filter in model.feedback) {
          removeFrom[filter] = true;
        }
      } else if (feedback[i].oldState !== 'all') {
        removeFrom[feedback[i].oldState] = true;
      }
      for (filter in removeFrom) {
        delete model.feedback[filter].raw[feedback[i].feedbackId];
        model.feedback[filter].diff[feedback[i].feedbackId] = {
          action: 'remove',
        };
        updatedStates[filter] = true;
      }
    }
    for (var state in updatedStates) {
      updateFeedbackCache(model.feedback[state]);
    }
  }

  function getOptionProps(optionId) {
    var props = {};
    if (optionId && pollInfo && pollInfo.poll_questions &&
      pollInfo.poll_questions[0] &&
      pollInfo.poll_questions[0].poll_options) {
      var options = pollInfo.poll_questions[0].poll_options;
      for (var i = 0; i < options.length; ++i) {
        if (optionId === options[i].id) {
          props = options[i];
          break;
        }
      }
    }
    return props;
  }

  function getOptionId(index) {
    var optionId = null;
    if (!isNaN(index) && pollInfo && pollInfo.poll_questions &&
      pollInfo.poll_questions[0] &&
      pollInfo.poll_questions[0].poll_options) {
      var options = pollInfo.poll_questions[0].poll_options;
      for (var i = 0; i < options.length; ++i) {
        if (index === i) {
          optionId = options[i].id;
          break;
        }
      }
    }
    return optionId;
  }

  function getPlayLink() {
    var append = accountName ? accountName + '/' : '';
    return links.playBase + append;
  }

  function getNextLink(selectedOptionId) {
    var nextLink = '';
    var targetPollId = 0;
    var optionProps = getOptionProps(+selectedOptionId);
    if (optionProps.nextLink && optionProps.nextLinkType) {
      if (optionProps.nextLinkType === 'poll') {
        nextLink = getPlayLink() + optionProps.nextLink;
      } else {
        nextLink = optionProps.nextLink;
      }
    } else if (hasSettings()) {
      var nextType = pollInfo.poll_setting.WEBNextType || '';
      if (nextType === 'poll') {
        targetPollId = pollInfo.poll_setting.WEBNextPollId;
        nextLink = (targetPollId) ? getPlayLink() + targetPollId : '';
      } else if (nextType === 'leaderboard') {
        nextLink = getPlayLink() + 'leaderboard';
      } else if (nextType === 'callToAction') {
        targetPollId = pollId;
        nextLink = (targetPollId) ? getPlayLink() + targetPollId + '/message' : '';
      }
    }
    return nextLink;
  }

  function getNextLinkButtonText() {
    return hasSettings() && pollInfo.poll_setting.WEBNextLinkButtonTitle;
  }

  function haveStoryLink(data) {
    data = data || pollInfo;
    return typeof data.poll_setting.WEBStoryLinkText === 'string' && data.poll_setting.WEBStoryLinkText.length > 0 &&
      typeof data.poll_setting.WEBStoryLinkURL === 'string' && data.poll_setting.WEBStoryLinkURL.length > 0;
  }

  function storyLinkProps() {
    if (pollInfo.poll_setting.WEBStoryLinkURL && pollInfo.poll_setting.WEBStoryLinkURL.lastIndexOf('http', 0) === -1) {
      pollInfo.poll_setting.WEBStoryLinkURL = 'http://' + pollInfo.poll_setting.WEBStoryLinkURL;
    }
    if (typeof pollInfo.poll_setting.WEBStoryLinkImage !== 'string') {
      pollInfo.poll_setting.WEBStoryLinkImage = '';
    } else if (pollInfo.poll_setting.WEBStoryLinkImage.length > 0 &&
      pollInfo.poll_setting.WEBStoryLinkImage.lastIndexOf('http', 0) === -1) {
      pollInfo.poll_setting.WEBStoryLinkImage = 'http://' + pollInfo.poll_setting.WEBStoryLinkImage;
    }
    return {
      url: pollInfo.poll_setting.WEBStoryLinkURL,
      image: pollInfo.poll_setting.WEBStoryLinkImage,
      text: pollInfo.poll_setting.WEBStoryLinkText,
    };
  }

  function putStoryLink() {
    var storyLink = storyLinkProps(),
      update = false,
      $storyLinkElem = {};

    if (!storyLink.url) {
      return;
    }
    if ($('.results-section .story-link, .results-section .story-link-basic').length) {
      $storyLinkElem = $('.results-section .story-link, .results-section .story-link-basic');
      update = true;
    } else if (!$('body').hasClass('basic-story-link')) {
      $storyLinkElem = $('.templates .story-link').clone();
    } else {
      $storyLinkElem = $('.templates .story-link-basic').clone();
    }

    $storyLinkElem.find('.btn-ctaitem').attr('href', storyLink.url);
    if (storyLink.image.length > 0) {
      $storyLinkElem.find('.ctaitem-img')
        .css('background-image', 'url("' + storyLink.image + '")')
        .removeClass('no-image');
    } else {
      $storyLinkElem.find('.ctaitem-img').addClass('no-image');
    }
    $storyLinkElem.find('.ctaitem-copy p').text(storyLink.text);

    !update && $('.results-section').append($storyLinkElem);
  }

  function feedbackDelta(type) {
    type = type || 'all';
    return model.feedback[type].diff;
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
    if (fallBackModeH) {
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

  function getStayTunedTemplate() {
    if (((pollInfo || {}).poll_setting || {}).stayTunedTemplate === 'custom') {
      return pollInfo.poll_setting.stayTunedTemplate + '?background=' + pollInfo.poll_setting.stayTunedBackground;
    }

    return ((pollInfo || {}).poll_setting || {}).stayTunedTemplate || 'spectrum';
  }

  function getOnPollClosing() {
    return ((pollInfo || {}).poll_setting || {}).WEBOnPollClosing;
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
    correctAnswer: getCorrectAnswer,
    nextLink: getNextLink,
    nextLinkButtonText: getNextLinkButtonText,
    addSettingsStore: addSettingsStore,
    submitFeedback: submitFeedback,
    vote: vote,
    background: getBackgroundURL,
    feedback: getFeedbackForView,
    feedbackDiff: feedbackDelta,
    mediumState: isVotingEnabled,
    isVoteable: isVoteable,
    toggleActive: toggleActive,
    active: isActive,
    type: getType,
    id: getPollId,
    mode: getMode,
    getStayTunedTemplate: getStayTunedTemplate,
    getPollInfo: getPollInfo,
    getActivePollByAccountName: getActivePollByAccountName,
    getOnPollClosing: getOnPollClosing,
    putStoryLink: putStoryLink
  };
})(jQuery, options, viewType, demoMode, templateLinks, EventManager, UserToken, SecureRequest, QRCode);
