$(document).ready(function(e) {
  var lastReceived = 0;
  var maxCharacterCount = 350;
  var lastPopularCount = 0;
  var latestPopularCount = 0;
  var $recentAnswers = $('.recent-answers');
  var $popularAnswers = $('.popular-answers');
  var $questionForm = $('.form-ask');
  var $questionInput = $('.form-question');
  var $nameInput = $('.form-name');
  var popularInterval = null;
  var latestInterval = null;
  var features = {};
  var socialUpvoteEnabled = true;
  var voteUpdateInProgress = false;
  var loading = false;
  var loadedCount = {};
  var limit = 20;
  var pageLimit = 20;
  var popularFeedbackRequestStart;
  var popularFeedbackRequestEnd;
  var latestFeedbackRequestStart;
  var latestFeedbackRequestEnd;
  var featuresRequestStart;
  var featuresRequestEnd;
  var scrollY = 0;
  var scrollableContainer;
  var authorEmail = '';

  function addItem(data, tab, append) {
    append = append || false;
    var letter = data.authorName ? data.authorName[0] : '';
    var $item = $('.templates .answer').clone();
    $item.find('.avatar').text(letter);
    $item.find('.user-name').text(data.authorName);
    $item.find('.answer-copy').text(data.message);
    $item.find('.answer-actions .btn-upvote .mb-0').text(data.voteCount);
    $item.addClass('author' +data.author);
    $item.data('author', data.author);
    $item.data('feedbackId', data.feedbackId);
    if (data.author === UserToken.getTokenByAccountName(accountName)) {
      $item.find('.answer-actions .btn-upvote').addClass('disabled');
    } else {
      $item.find('.answer-actions .btn-upvote').removeClass('disabled');
    }
    !features.feedbackUpvotingEnabled && $item.find('.answer-actions .btn-upvote').hide();
    if (append) {
      $item.appendTo(tab).slideDown(250);
    } else {
      $item.prependTo(tab).slideDown(250);
    }
  }

  function initializeList(data, $tab) {
    if (!data.length) return;
    $tab = $tab || $recentAnswers;
    data.forEach(function(item) {
      addItem(item, $tab, true);
    });
  }

  function prependToList(data, $tab) {
    if (!data.length) return;
    $tab = $tab || $recentAnswers;
    data.reverse().forEach(function(item) {
      addItem(item, $tab, false);
    });
  }

  $('.btn-deleteanswer').on('click', function(e) {
    e.preventDefault();
    var answer = $(this).parents('.answer');
    answer.slideUp(200, function() {
      answer.remove();
    })
  });

  $('.btn-editanswer').on('click', function(e) {
    e.preventDefault();
    var answerCopy = $(this).parents('.answer').find('.answer-copy').text();
    $('.form-editq').val( $.trim(answerCopy) );
  });

  function getFeedbackList(filter, cb) {
    filter = filter || 'all';
    if (!accountName) {
      initializeList([]);
    }
    $.ajax({
      url: apiPath + 'api/v1/questionAnswer/all/' + accountName,
      type: 'GET',
      data: {
        refDateTime: filter === 'popularity' ? 0 : lastReceived,
        order: 'latest',
        type: 'audienceQa',
        checkModeration: true,
        sortBy: filter === 'popularity' ? filter : null,
        limit: limit
      },
      contentType: 'application/json',
      success: function(data) {
        cb(data);
      }
    });
  }

  function getVotedFeedbackList() {
    $.ajax({
      type: 'GET',
      url: links.votedFeedbackList + UserToken.getTokenByAccountName(accountName),
      success: function(data) {
        var feedbackIds = data.Items.map(function(item) {
          return item.feedbackId;
        });
        $('.answer').each(function(i) {
          if (feedbackIds.indexOf($(this).data('feedbackId')) !== -1) {
            $(this).find('.btn-upvote').addClass('active');
          }
        });
      }
    });
  }

  function voteForQuestion(feedbackId, voteCount, cb) {
    voteCount = voteCount || 1;
    $.ajax({
      type: 'PUT',
      data: {
        voterId: UserToken.getTokenByAccountName(accountName),
        feedbackId: feedbackId,
        voteCount: voteCount
      },
      url: links.voteForFeedback,
      success: function(data) {
        cb(data);
      }
    });
  }

  function getCount(hasVote, cb) {
    $.ajax({
      url: apiPath + 'api/v1/questionAnswer/count/' + accountName,
      type: 'GET',
      data: {
        type: 'audienceQa',
        hasVote: hasVote
      },
      contentType: 'application/json',
      success: function(data) {
        cb(data);
      }
    });
  }

  function setQuestionCount($rootElement, type) {
    var hasVote = type !== 'all';
    getCount(hasVote, function(count) {
      $rootElement.find('.answers-no').text(count + ' questions');
    });
  }

  /**
   * @todo use this function to get data chunk by chunk.
   * Apply after having sockets in place (detect Moderation state change)
   */
  /*function getLatestFeedbackList() {
    getFeedbackList('all', function(data) {
      if (data.length) {
        lastReceived = data[0].starredTimeStamp || data[0].receivedTimeStamp;
        $recentAnswers.removeClass('answers-blank');
        if (lastReceived === 0) {
          initializeList(data, $recentAnswers);
        } else {
          prependToList(data, $recentAnswers);
        }
        setQuestionCount($('#rec'));
      } else {
        !$('#rec .answer').length && $recentAnswers.addClass('answers-blank');
      }
    });
  }*/

  function getLatestFeedbackList() {
    if (latestFeedbackRequestEnd && latestFeedbackRequestStart && latestFeedbackRequestStart > latestFeedbackRequestEnd) {
      return;
    }
    latestFeedbackRequestStart = new Date();
    getFeedbackList('all', function(data) {
      latestFeedbackRequestEnd = new Date();
      loadedCount.all = data.length;
      loading = false;
      if (data.length) {
        getVotedFeedbackList();
        $recentAnswers.removeClass('answers-blank');
        $recentAnswers.find('.answer').remove();
        initializeList(data, $recentAnswers);
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        $recentAnswers.find('.answer').remove();
        !$('#rec .answer').length && $recentAnswers.addClass('answers-blank');
      }
    });
    setQuestionCount($('#rec'), 'all');
  }


  function getPopularFeedbackList() {
    if (popularFeedbackRequestEnd && popularFeedbackRequestStart && popularFeedbackRequestStart > popularFeedbackRequestEnd) {
      return;
    }
    popularFeedbackRequestStart = new Date();
    getFeedbackList('popularity', function(data) {
      popularFeedbackRequestEnd = new Date();
      loadedCount.popular = data.length;
      loading = false;
      if (data.length) {
        $popularAnswers.removeClass('answers-blank');
        $popularAnswers.find('.answer').remove();
        initializeList(data, $popularAnswers);
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        $popularAnswers.find('.answer').remove();
        !$('#pop .answer').length && $popularAnswers.addClass('answers-blank');
      }
      setQuestionCount($('#pop'), 'popularity');
    });
  }

  function submitQuestion(text, userId, authorName) {
    $.ajax({
      type: 'POST',
      url: links.submitAudienceQuestion,
      data: {
        pollId: -1,
        feedback: text,
        voterId: UserToken.getTokenByAccountName(accountName),
        userId: +userId,
        authorName: authorName,
        authorEmail: authorEmail
      },
      success: function(data) {
        if (data.length) {
          UiNotification.new('Thank you! Your question is submitted successfully', {
            type: 'success',
            timeout: true
          });
        }
      },
      error: function(err) {
        UiNotification.new('Failed to submit question:', {
          type: 'warning',
          timeout: true
        });
      },
    });
  }

  function showStayTuned() {
    $('section').hide();
    $('body').addClass('audience-qa-disabled');
    $('.no-active-audience-qa').animate({ 'bottom': '0%' }, 500, 'easeOutBounce');
  }

  function hideStayTuned() {
    $('section').show();
    $('body').removeClass('audience-qa-disabled');
    $('.no-active-audience-qa').animate({ 'bottom': '120%' }, 500, 'easeInBack');
  }

  function startPolling() {
    popularInterval = setInterval(getPopularFeedbackList, 5000);
    latestInterval = setInterval(getLatestFeedbackList, 5000);
  }

  function stopPolling() {
    popularInterval && clearInterval(popularInterval);
    latestInterval && clearInterval(latestInterval);
    popularInterval = null;
    latestInterval = null;
  }

  function refreshLayout() {
    if (features.audienceQa) {
      if (!popularInterval && !latestInterval) {
        startPolling();
        hideStayTuned();
      }
      if (socialUpvoteEnabled !== features.feedbackUpvotingEnabled) {
        socialUpvoteEnabled = features.feedbackUpvotingEnabled;
        latestPopularCount = 0;
        lastPopularCount = 0;
        getLatestFeedbackList();
        getPopularFeedbackList();
      }
    } else {
      stopPolling();
      showStayTuned();
    }
  }

  function getFeatures() {
    if (featuresRequestEnd && featuresRequestStart && featuresRequestStart > featuresRequestEnd) {
      return;
    }
    featuresRequestStart = new Date();
    $.ajax({
      url: apiPath + 'api/v1/open/user/features',
      type: 'GET',
      data: {
        userId: userId
      },
      contentType: 'application/json',
      success: function(data) {
        featuresRequestEnd = new Date();
        data.forEach(function(item) {
          features[item.name] = item.enabled === 'true';
        });
        refreshLayout();
      }
    });
  }

  function showHideHeader() {
    var header = getParameterByName('h');
    if (Number.isNaN(Number(header)) || Number(header) === 0) {
      $('.grid-head').hide();
    }
  }

  function setLinkColors() {
    var group = getParameterByName('group');
    if (group === 'rave') {
      $('.nav-tabs').addClass('rave-tabs');
    }
  }

  function getAuthorEmail() {
    authorEmail = getParameterByName('email');
  }
  
  function getActiveTab() {
    const $activeTab = $('#answerTab a.active');
    return $activeTab.attr('id') === 'pop-tab' ? 'popular' : 'all';
  }

  function setupInfiniteScroll() {
    const scrollHandler = function() {
      var element = this;
      scrollY = $(element).scrollTop();
      scrollableContainer = $(element);
      var parentHeight = ($.isWindow(element)) ? $(document).height() : $(element)[0].scrollHeight;
      var bottomPosition = parentHeight - ($(element).scrollTop() + $(element).height());
      var activeTab = getActiveTab();
      if (bottomPosition < 120 && !loading && loadedCount[activeTab] === limit) {
        loading = true;
        limit += pageLimit;
        activeTab === 'all' ? getLatestFeedbackList() : getPopularFeedbackList();
      }
    };
    $(window).scroll(scrollHandler);
    $('#answerTabContent').scroll(scrollHandler);
    $('.tab-pane').scroll(scrollHandler);
  }

  function initUI() {
    showHideHeader();
    setLinkColors();
    getAuthorEmail();
    getFeatures();
    getLatestFeedbackList();
    getPopularFeedbackList();
    if (audienceQaEnabled) {
      startPolling();
    } else {
      showStayTuned();
    }
    setInterval(getFeatures, 5000);
    setupInfiniteScroll();
  }

  function insertQuestion(content, authorName) {
    submitQuestion(content, userId, authorName);
  }

  function openQuestionInput() {
    $('.form-group-q, .form-group-submit').slideDown(400, function() {
      $questionInput.focus();
    });
  }

  function closeQuestionInput() {
    $('.form-group-q, .form-group-submit').slideUp(250, function() {
      var userName = $nameInput.val();
      if (userName !== '') {
        $('.dropdown-user-name, .dropdown-user-name-input').text(userName);
        $questionForm.addClass('form-ask-withname');
      }
      $questionInput.val('');
      $questionInput.trigger('keyup');
    });
  }

  function updateCharactersLeft(e) {
    var message = $(this).val();
    var count = message.length;
    if (count > maxCharacterCount) {
      $(this).val(message.slice(0, maxCharacterCount));
    } else {
      var charactersLeft = maxCharacterCount - count;
      $('.form-ask-count').text(charactersLeft);
    }
  }

  if ($('.form-ask-fake').length !== 0) {
    $('.form-ask-fake').on('click', function(e) {
      e.preventDefault();
      openQuestionInput();
    });
  }

  $questionInput.on('keyup', throttle(updateCharactersLeft, 300));

  $('#modal-editq').on('shown.bs.modal', function (e) {
    $('.form-editq').focus();
  });

  $questionForm.on('submit', function(e) {
    e.preventDefault();
    var answer = $questionInput.val();
    var userName = $nameInput.val();

    if (userName.length > 0) {
      $('.dropdown-user-name, .dropdown-user-name-input').text(userName);
      $questionForm.addClass('form-ask-withname');
      closeQuestionInput();
    }
    if (answer.length > 0) {
      insertQuestion(answer, userName);
      closeQuestionInput();
    }
  });

  $('.btn-ask').on('click', function(e) {
    e.preventDefault();
    $questionForm.submit();
  });

  $('.btn-editname').on('click', function(e) {
    e.preventDefault();
    var userName = $('.dropdown-user-name').text();
    $questionForm.removeClass('form-ask-withname');
    $nameInput.val(userName).focus();
  });

  $('.answers').on('click', '.answer-actions .btn-upvote', function (e) {
    e.preventDefault();
    if (voteUpdateInProgress) return;
    voteUpdateInProgress = true;
    var $button = $(this);
    var feedbackId = $button.closest('.answer').data('feedbackId');
    var voteCount = 0;
    if ($button.hasClass('active')) {
      feedbackId && voteForQuestion(feedbackId, -1, function(data) {
        voteUpdateInProgress = false;
        if (data.voteRemoved) {
          $button.removeClass('active');
          voteCount = Number($button.find('.mb-0').text()) - 1;
          voteCount = voteCount > 0 ? voteCount : 0;
          $button.find('.mb-0').text(voteCount);
        }
      });
    } else {
      feedbackId && voteForQuestion(feedbackId, 1, function (data) {
        voteUpdateInProgress = false;
        if (data.voteAdded) {
          $button.addClass('active');
          voteCount = Number($button.find('.mb-0').text()) + 1;
          $button.find('.mb-0').text(voteCount);
        }
      });
    }
  });

  $('.nav-item').on('click', function() {
    scrollableContainer && scrollableContainer.scrollTop(0);
  });

  initUI();
});
