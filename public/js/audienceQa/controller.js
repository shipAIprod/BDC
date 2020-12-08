const AudienceController = (function($, noty, storage) {
  const $recentAnswers = $('.recent-answers');
  const $popularAnswers = $('.popular-answers');
  const $myAnswers = $('.answers-my');
  const $questionForm = $('.form-ask');
  const $questionInput = $('.form-question');
  const $nameInput = $('.form-name');
  const loadedCount = {};
  const loadedReplies = {};
  const expandedReplies = {
    my: [],
    recent: [],
    popular: []
  };

  const userNameProperties = {};
  var lastReceived = 0;
  var myLastReceivedTimeStamp = 0;
  var features = {};
  var oldFeatures = {};
  var voteUpdateInProgress = false;
  var loading = false;
  var limit = 20;
  var pageLimit = 20;
  var scrollY = 0;
  var scrollableContainer;
  var unreadReplies = 0;
  var feedbackSubmissionInProgress = false;

  function convertUrls(text) {
    const urlExpression = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;
    return text.replace(urlExpression, function(match) {
      return '<a target="_blank" href="' + match + '">' + match + '</a>';
    });
  }

  function addReply(data, isExpanded) {
    const replies = data.children;
    const message = ((replies || [])[0] || {}).message || loadedReplies[data.feedbackId] || '';
    const $item = $('.templates .reply').clone();
    $item.find('.admin-answer-body p').html(convertUrls(message));
    if (isExpanded) {
      $item.find('.admin-answer-head').addClass('active');
      $item.find('.admin-answer-body').show();
    }
    return $item.html();
  }

  function markAsRead() {
    try {
      unreadReplies = 0;
      $('#myq-tab .badge').text('').hide();
      const replies = JSON.parse(storage.get('replies'));
      if (!replies) return;
      for (let reply in replies) {
        replies[reply] = 1;
      }
      storage.set('replies', JSON.stringify(replies));
    } catch (e) {}
  }

  function setUnread(count) {
    try {
      if (!count) {
        const replies = JSON.parse(storage.get('replies')) || {};
        for (let reply in replies) {
          !replies[reply] && ++unreadReplies;
        }
      }
      count = count || unreadReplies;
      count && $('#myq-tab .badge').text(count).show();
    } catch (e) {}
  }

  function randomDistinctColorHex() {
    var hue = Math.floor(Math.random() * 100) * 6;
    return $.Color({
      hue: hue,
      saturation: 0.9,
      lightness: 0.6,
      alpha: 1
    }).toHexString();
  };

  function addFeedbackRow(data, tab, action, isExpanded) {
    const authorName = data.authorName;
    const letter = authorName ? authorName[0] : '';
    const $item = $('.templates .answer').clone();
    $item.find('.avatar').text(letter);
    $item.find('.user-name').text(authorName);
    if (!userNameProperties[authorName]) {
      userNameProperties[authorName] = {
        colour: randomDistinctColorHex()
      };
    }
    $item.find('.avatar').css({
      'background-color': userNameProperties[authorName].colour
    });
    $item.find('.answer-copy').html(convertUrls(data.message) + (data.hasReply ? addReply(data, isExpanded) : ''));
    if (!userNameProperties[authorName]) {
      userNameProperties[authorName] = {
        colour: randomDistinctColorHex()
      };
    }
    $item.find('.avatar').css({
      'background-color': userNameProperties[authorName].colour
    });
    $item.find('.user-name').css({
      'color': userNameProperties[authorName].colour
    });
    $item.find('.answer-copy').html(data.message + (data.hasReply ? addReply(data, isExpanded) : ''));
    $item.find('.answer-actions .btn-upvote .mb-0').text(data.voteCount);
    $item.addClass('feedback-' + data.feedbackId);
    $item.data('voteCount', data.voteCount);
    $item.data('starredTimeStamp', data.starredTimeStamp);
    $item.data('author', data.author);
    $item.data('feedbackId', data.feedbackId);
    if (data.author === UserToken.getTokenByAccountName(accountName)) {
      $item.find('.answer-actions .btn-upvote').addClass('disabled');
    } else {
      $item.find('.answer-actions .btn-upvote').removeClass('disabled');
    }
    !features.feedbackUpvotingEnabled && $item.find('.answer-actions .btn-upvote').hide();
    if (action === 'append') {
      $item.appendTo(tab).slideDown(250);
    } else if (action === 'prepend') {
      $item.prependTo(tab).slideDown(250);
    } else if (action === 'before') {
      tab.before($item).slideDown(250);
    }
  }

  function addPopularFeedbackRow(tabName, item) {
    const $tab = tabName === 'popular' ?  $popularAnswers : $recentAnswers;
    const property = tabName === 'popular' ? 'voteCount' : 'starredTimeStamp';
    let inserted = false;
    $tab.find('.answer').each(function (i, el) {
      if ((item.feedback || {})[property] >= $(el).data(property)) {
        addFeedbackRow(item.feedback, $(el), 'before', false);
        inserted = true;
        return false;
      }
    });
    if (!inserted) {
      !$tab.find('.answer').length && uiActions.removeAnswerBlank($tab.parent('.tab-pane'));
      addFeedbackRow(item.feedback, $tab, 'append', false);
    }
  }

  function removeFeedback(feedbackId, $parent) {
    $parent ?
    $parent.find('.feedback-' + feedbackId).remove() :
    $('.feedback-' + feedbackId).remove();
    !$recentAnswers.find('.answer').length && uiActions.addAnswerBlank($recentAnswers);
    !$popularAnswers.find('.answer').length && uiActions.addAnswerBlank($popularAnswers);
    !$myAnswers.find('.answer').length && hideMyQuestions();
  }

  function initializeList(data, $tab, tabName) {
    if (!data.length) return;
    $tab = $tab || $recentAnswers;
    data.forEach(function(item) {
      addFeedbackRow(item, $tab, 'append', expandedReplies[tabName].indexOf(item.feedbackId) !== -1);
    });
  }

  function showMyQuestions() {
    uiActions.removeAnswerBlank($myAnswers);
    $('#myq-tab').parent('.nav-item').show();
  }

  function  hideMyQuestions() {
    uiActions.addAnswerBlank($myAnswers);
    $('#myq-tab').parent('.nav-item').hide();
    uiActions.getActiveTab() === 'my' && uiActions.showFirstTab();
  }

  function prependToList(data, $tab, tabName) {
    if (!data.length) return;
    $tab = $tab || $recentAnswers;
    data.reverse().forEach(function(item) {
      addFeedbackRow(item, $tab, 'prepend', expandedReplies[tabName].indexOf(item.feedbackId) !== -1);
    });
  }

  function getFeedbackList(filter, cb) {
    filter = filter || 'all';
    if (!accountName) {
      initializeList([]);
    }
    AudienceQaApi.getFeedbackList(accountName, {
      refDateTime: filter === 'popularity' ? 0 : lastReceived,
      order: 'latest',
      type: 'audienceQa',
      checkModeration: true,
      sortBy: filter === 'popularity' ? filter : null,
      limit: limit
    }).then(function(data) {
      cb(null, data);
    }).catch(function(err) {
      cb(err);
    });
  }

  function getMyQuestions(cb) {
    AudienceQaApi
      .getMyQuestions(UserToken.getTokenByAccountName(accountName), {
      receivedTimeStamp: myLastReceivedTimeStamp,
      limit: limit
    }).then(function(data) {
      cb(data);
    }).catch(function() {
      cb();
    });
  }

  function getVotedFeedbackList() {
    AudienceQaApi
    .getVotedFeedbackList(UserToken.getTokenByAccountName(accountName))
    .then(function(data) {
      const feedbackIds = data.Items.map(function(item) {
        return item.feedbackId;
      });
      $('.answer').each(function(i) {
        if (feedbackIds.indexOf($(this).data('feedbackId')) !== -1) {
          $(this).find('.btn-upvote').addClass('active').data('voted', 1);
        }
      });
    });
  }

  function voteForQuestion(feedbackId, voteCount, cb) {
    voteCount = voteCount || 1;
    AudienceQaApi.voteForQuestion({
      voterId: UserToken.getTokenByAccountName(accountName),
      feedbackId: feedbackId,
      voteCount: voteCount
    }).then(function(data) {
      cb(data);
    });
  }

  function loadReply(feedbackId, cb) {
    AudienceQaApi
    .loadReply(feedbackId)
    .then(function(data) {
      if (!((data || [])[0] || {}).message) return;
      loadedReplies[feedbackId] = data[0].message;
      cb(data[0].message);
    });
  }

  function setQuestionCount($rootElement, type, increment) {
    if (increment) {
      const count = $rootElement.data('count') + increment || 0;
      $rootElement.find('.answers-no').text(count + ' questions');
      $rootElement.data('count', count);
    } else {
      AudienceQaApi
        .getCount(type === 'my' ? UserToken.getTokenByAccountName(accountName) : null, type !== 'all')
        .then(function(count) {
          $rootElement.find('.answers-no').text(count + ' questions');
          $rootElement.data('count', count);
        });
    }
  }

  function getLatestFeedbackList() {
    getFeedbackList('all', function(err, data) {
      if (!data) return;
      loadedCount.all = data.length;
      loading = false;
      if (data.length) {
        uiActions.removeAnswerBlank($recentAnswers);
        initializeList(data, $recentAnswers, 'recent');
        getVotedFeedbackList();
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        uiActions.addAnswerBlank($recentAnswers);
      }
    });
    // setQuestionCount($('#rec'), 'all');
  }

  function getPopularFeedbackList() {
    getFeedbackList('popularity', function(err, data) {
      if (!data) return;
      loadedCount.popular = data.length;
      loading = false;
      if (data.length) {
        uiActions.removeAnswerBlank($popularAnswers);
        initializeList(data, $popularAnswers, 'popular');
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        uiActions.addAnswerBlank($popularAnswers);
      }
      // setQuestionCount($('#pop'), 'popularity');
    });
  }

  function getMyFeedbackList() {
    getMyQuestions(function(data) {
      if (!data) return;
      loadedCount.my = data.length;
      loading = false;
      if (data.length) {
        showMyQuestions();
        if (!expandedReplies.my.length) {
          data.forEach(function(d) {
            expandedReplies.my.push(d.feedbackId);
          });
        }
        initializeList(data, $myAnswers, 'my');
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        hideMyQuestions();
      }
      // setQuestionCount($('#myq'), 'my');
    });
  }

  function submitQuestion(text, userId, authorName) {
    if (feedbackSubmissionInProgress) return;
    feedbackSubmissionInProgress = true;
    AudienceQaApi.submitQuestion({
      pollId: -1,
      feedback: text,
      voterId: UserToken.getTokenByAccountName(accountName),
      accountName: accountName,
      authorName: authorName,
      authorEmail: uiActions.getAuthorEmail() || ''
    })
    .then(function() {
      noty.new('<svg width="1em" height="1em" viewBox="0 0 16 16" class="bi bi-check-circle-fill" fill="currentColor" xmlns="http://www.w3.org/2000/svg">\n' +
        '  <path fill-rule="evenodd" d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>\n' +
        '</svg>', {
        type: 'success',
        timeout: 'short'
      });
    })
    .catch(function() {
      noty.new('Failed to submit question:', {
        type: 'warning',
        timeout: 'short'
      });
    })
    .finally(function() {
      feedbackSubmissionInProgress = false;
    });
  }

  function getLists() {
    getPopularFeedbackList();
    getLatestFeedbackList();
    getMyFeedbackList();
  }

  function refreshLayout() {
    if (oldFeatures.audienceQa !== features.audienceQa ||
      oldFeatures.feedbackUpvotingEnabled !== features.feedbackUpvotingEnabled ||
      oldFeatures.feedbackModerationEnabled !== features.feedbackModerationEnabled) {
      if (features.audienceQa) {
        uiActions.hideStayTuned();
        getLists();
      } else {
        uiActions.showStayTuned();
      }
    }
    $questionForm[ features.anonymityEnabled ? 'addClass' : 'removeClass' ]('anonymous-question');
  }

  function getFeatures() {
    try {
      oldFeatures = JSON.parse(JSON.stringify(features));
      AudienceQaApi.getFeatures()
        .then(function(data) {
          features = data;
          refreshLayout();
        });
    } catch (e) {}
  }

  function onFeedbackFeatureChange(item) {
    try {
      oldFeatures = JSON.parse(JSON.stringify(features));
      item.propertyName && (features[item.propertyName] = item.value);
      refreshLayout();
    } catch(e) {}
  }

  function onFeedbackSubmit(item) {
    if (item.state === 'profane') return;
    if (!features.feedbackModerationEnabled)  {
      !$recentAnswers.find('.answer').length && uiActions.removeAnswerBlank($recentAnswers);
      prependToList([item], $recentAnswers, 'recent');
      setQuestionCount($('#rec'), 'all', true);
    }
    if (item.author === UserToken.getTokenByAccountName(accountName)) {
      !$myAnswers.find('.answer').length && showMyQuestions();
      prependToList([item], $myAnswers, 'my');
      setQuestionCount($('#myq'), 'my', true);
    }
  }

  function onFeedbackReply(item) {
    try {
      $('.feedback-' + item.parentFeedbackId).each(function (i) {
        const message = $(this).find('.answer-copy').html();
        $(this).find('.answer-copy').html(message + addReply({ children: [item] }, false));
        if ($(this).parent('.answers').attr('data-tab-name') !== 'my') return;
        ++unreadReplies;
        setUnread(unreadReplies);
        const replies = JSON.parse(storage.get('replies')) || {};
        replies[item.feedbackId] = 0;
        storage.set('replies', JSON.stringify(replies));
      });
    } catch (e) {}
  }

  function onFeedbackMove(item) {
    const $container = item.newState === 'archived' ? $('.recent-answers, .popular-answers') : $('body');
    if (item.newState === 'removed' || item.newState === 'archived') {
      $container.find('.feedback-' + item.feedbackId).parents('.tab-pane').each(function() {
        setQuestionCount($(this), null, -1);
      });
      removeFeedback(item.feedbackId, $container);
    } else if (item.newState === 'starred' &&
      (item.oldState  === 'archived' || (item.oldState  === 'unread' && features.feedbackModerationEnabled))) {
      !$recentAnswers.find('.answer').length && uiActions.removeAnswerBlank($recentAnswers);
      addPopularFeedbackRow('recent', item);
      setQuestionCount($('#rec'), null, 1);
      if ((item.feedback || {}).voteCount) {
        !$popularAnswers.find('.answer').length && uiActions.removeAnswerBlank($popularAnswers);
        addPopularFeedbackRow('popular', item);
        setQuestionCount($('#pop'), null, 1);
      }
    }
  }

  function onFeedbackVote(item) {
    removeFeedback(item.feedbackId, $popularAnswers);
    if ((item.feedback || {}).voteCount > 0) {
      !$popularAnswers.find('.answer').length && uiActions.removeAnswerBlank($popularAnswers);
      addPopularFeedbackRow('popular', item);
    }
    const $button = $('.feedback-' + item.feedbackId).find('.btn-upvote');
    if (item.voterId === UserToken.getTokenByAccountName(accountName)) {
      item.voteRemoved ?
        $button.removeClass('active').data('voted', 0) :
        $button.addClass('active').data('voted', 1);
    }
    setQuestionCount($('#pop'), null, item.voteRemoved ? -1 : 1);
    $button.find('.mb-0').text((item.feedback || {}).voteCount || 0);
  }

  function onFeedbackReset() {
    getLists();
  }

  function setupInfiniteScroll() {
    const scrollHandler = function() {
      const element = this;
      scrollY = $(element).scrollTop();
      scrollableContainer = $(element);
      const parentHeight = ($.isWindow(element)) ? $(document).height() : $(element)[0].scrollHeight;
      const bottomPosition = parentHeight - ($(element).scrollTop() + $(element).height());
      const activeTab = uiActions.getActiveTab();
      if (bottomPosition < 120 && !loading && loadedCount[activeTab] === limit) {
        loading = true;
        limit += pageLimit;
        activeTab === 'all' ? getLatestFeedbackList(false) : getPopularFeedbackList(false);

        switch(activeTab) {
          case 'all':
            getLatestFeedbackList(false);
            break;
          case 'my':
            getMyFeedbackList(false);
            break;
          default:
            getLatestFeedbackList(false);
        }
      }
    };
    $(window).scroll(scrollHandler);
    $('#answerTabContent').scroll(scrollHandler);
    $('.tab-pane').scroll(scrollHandler);
  }

  function insertQuestion(content, authorName) {
    submitQuestion(content, userId, authorName);
  }

  function submitFeedback(e) {
    e.preventDefault();
    const answer = $questionInput.val();
    const userName = features.anonymityEnabled ? '' : $nameInput.val();
    if (userName.length > 0) {
      uiActions.setUserName(userName);
      uiActions.closeQuestionInput();
    }
    if (answer.length > 0) {
      insertQuestion(answer, userName);
      uiActions.closeQuestionInput();
    }
  }

  $questionForm.on('submit', submitFeedback);

  function addToExpanded(tab, feedbackId) {
    tab.data('tabName') === 'my' && markAsRead();
    expandedReplies[tab.data('tabName')].push(feedbackId);
  }

  function removeFromExpanded(tab, feedbackId) {
    const index = expandedReplies[tab.data('tabName')].indexOf(feedbackId);
    index !== -1 && expandedReplies[tab.data('tabName')].splice(index, 1);
  }

  $('.answers').on('click', '.admin-answer-head', function(e) {
    e.preventDefault();
    const parent = $(this).parents('.answer');
    const tab =  $(this).parents('.answers');
    if ($(this).hasClass('active')) {
      removeFromExpanded(tab, parent.data('feedbackId'));
    } else {
      if (loadedReplies[parent.data('feedbackId')]) {
        addToExpanded(tab, parent.data('feedbackId'), parent.find('.admin-answer-body').text());
      } else {
        const $preloader = $('.templates .preloader-logo').clone();
        $(this).siblings('.admin-answer-body').prepend($preloader);
        loadReply(parent.data('feedbackId'), function(message) {
          $('.feedback-' + parent.data('feedbackId')).find('.admin-answer-body').html(convertUrls(message));
          addToExpanded(tab, parent.data('feedbackId'));
        });
      }
    }
    parent.find('.admin-answer-body').slideToggle(250);
    $(this).toggleClass('active');
  });

  $('.answers').on('click', '.answer-actions .btn-upvote', function (e) {
    e.preventDefault();
    if (voteUpdateInProgress) return;
    voteUpdateInProgress = true;
    const $preloader = $('.templates .preloader-logo').clone();
    $(this).prepend($preloader);
    const feedbackId = $(this).closest('.answer').data('feedbackId');
    feedbackId && voteForQuestion(feedbackId, $(this).data('voted') ? -1 : 1, function(data) {
      voteUpdateInProgress = false;
      $preloader.remove();
    });
  });

  $('.nav-item').on('click', function() {
    scrollableContainer && scrollableContainer.scrollTop(0);
    if ($(this).find('#myq-tab').length) {
      markAsRead();
    }
  });

  const init = function() {
    uiActions.initHeader();
    uiActions.initTheme();
    uiActions.initName();
    getFeatures();
    setupInfiniteScroll();
    setUnread();
  }

  return {
    init: init,
    onFeedbackFeatureChange: onFeedbackFeatureChange,
    onFeedbackSubmit: onFeedbackSubmit,
    onFeedbackReply: onFeedbackReply,
    onFeedbackMove: onFeedbackMove,
    onFeedbackVote: onFeedbackVote,
    onFeedbackReset: onFeedbackReset
  }
})(jQuery, UiNotification, BrowserStorage);
