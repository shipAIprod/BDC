$(document).ready(function(e) {
  var lastReceived = 0;
  var myLastReceivedTimeStamp = 0;
  var maxCharacterCount = 350;
  var $recentAnswers = $('.recent-answers');
  var $popularAnswers = $('.popular-answers');
  var $myAnswers = $('.answers-my');
  var $questionForm = $('.form-ask');
  var $questionInput = $('.form-question');
  var $nameInput = $('.form-name');
  var features = {};
  var oldFeatures = {};
  var voteUpdateInProgress = false;
  var loading = false;
  var loadedCount = {};
  var limit = 20;
  var pageLimit = 20;
  var scrollY = 0;
  var scrollableContainer;
  var authorEmail = '';
  var stopPolling = false;
  var expandedReplies = {
    my: [],
    recent: [],
    popular: []
  };
  var loadedReplies = {};

  function addReply(data, isExpanded) {
    if (!data.hasReply) return '';
    var replies = data.children;
    var message = ((replies || [])[0] || {}).message || loadedReplies[data.feedbackId] || '';
    var $item = $('.templates .reply').clone();
    $item.find('.admin-answer-body p').text(message);
    if (isExpanded) {
      $item.find('.admin-answer-head').addClass('active');
      $item.find('.admin-answer-body').show();
    }
    return $item.html();
  }

  function addItem(data, tab, append, isExpanded) {
    append = append || false;
    var authorName = data.authorName;
    var letter = authorName ? authorName[0] : '';
    var $item = $('.templates .answer').clone();
    $item.find('.avatar').text(letter);
    $item.find('.user-name').text(authorName);
    $item.find('.answer-copy').html(data.message + addReply(data, isExpanded));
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

  function initializeList(data, $tab, tabName) {
    if (!data.length) return;
    $tab = $tab || $recentAnswers;
    data.forEach(function(item) {
      addItem(item, $tab, true, expandedReplies[tabName].indexOf(item.feedbackId) !== -1);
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
      url: qaApi + accountName,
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
      },
      error: function(err) {
        cb();
      }
    });
  }

  function getMyQuestions(cb) {
    $.ajax({
      type: 'GET',
      url: links.voterFeedbackList + UserToken.getTokenByAccountName(accountName),
      data: {
        receivedTimeStamp: myLastReceivedTimeStamp,
        limit: limit
      },
      success: function(data) {
        cb(data);
      },
      error: function(err) {
        cb();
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
      url: qaCountApi,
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

  function myQuestionCount(cb) {
    $.ajax({
      url: voterQaCountApi + UserToken.getTokenByAccountName(accountName) + '/qa/count',
      type: 'GET',
      contentType: 'application/json',
      success: function(data) {
        console.log('data', data.Count)
        cb((data || {}).Count || 0);
      },
      error: function(data) {
        cb(0)
      }
    });
  }

  function loadReply(feedbackId, cb) {
    $.ajax({
      url: links.voterFeedbackURL + feedbackId + '/reply',
      type: 'GET',
      contentType: 'application/json',
      success: function(data) {
        if (!((data || [])[0] || {}).message) return;
        loadedReplies[feedbackId] = data[0].message;
        cb(data[0].message);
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

  function getLatestFeedbackList(recursive) {
    if (stopPolling) return;
    getFeedbackList('all', function(data) {
      if (recursive) {
        setTimeout(function() {
          getLatestFeedbackList(recursive);
        }, 5000);
      }
      if (!data) return;
      loadedCount.all = data.length;
      loading = false;
      if (data.length) {
        getVotedFeedbackList();
        $recentAnswers.removeClass('answers-blank');
        $recentAnswers.find('.answer').remove();
        initializeList(data, $recentAnswers, 'recent');
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        $recentAnswers.find('.answer').remove();
        !$('#rec .answer').length && $recentAnswers.addClass('answers-blank');
      }
    });
    setQuestionCount($('#rec'), 'all');
  }

  function getPopularFeedbackList(recursive) {
    if (stopPolling) return;
    getFeedbackList('popularity', function(data) {
      if (recursive) {
        setTimeout(function() {
          getPopularFeedbackList(recursive);
        }, 5000);
      }
      if (!data) return;
      loadedCount.popular = data.length;
      loading = false;
      if (data.length) {
        $popularAnswers.removeClass('answers-blank');
        $popularAnswers.find('.answer').remove();
        initializeList(data, $popularAnswers, 'popular');
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        $popularAnswers.find('.answer').remove();
        !$('#pop .answer').length && $popularAnswers.addClass('answers-blank');
      }
      setQuestionCount($('#pop'), 'popularity');
    });
  }

  function getMyFeedbackList(recursive) {
    if (stopPolling) return;
    getMyQuestions(function(data) {
      if (recursive) {
        setTimeout(function() {
          getMyFeedbackList(recursive);
        }, 5000);
      }
      if (!data) return;
      loadedCount.myTab = data.length;
      loading = false;
      if (data.length) {
        $myAnswers.removeClass('answers-blank');
        $myAnswers.find('.answer').remove();
        if (!expandedReplies.my.length) {
          data.forEach((d) => {
            expandedReplies.my.push(d.feedbackId);
          });
        }
        initializeList(data, $myAnswers, 'my');
        scrollY && scrollableContainer && scrollableContainer.scrollTop(scrollY);
      } else {
        $myAnswers.find('.answer').remove();
        !$('#myq .answer').length && $myAnswers.addClass('answers-blank');
      }

      myQuestionCount(function(count) {
        $('#myq').find('.answers-no').text(count + ' questions');
      });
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
    stopPolling = false;
    getPopularFeedbackList(true);
    getLatestFeedbackList(true);
    getMyFeedbackList(true);
  }

  function refreshLayout() {
    if (oldFeatures.audienceQa !== features.audienceQa ||
      oldFeatures.feedbackUpvotingEnabled !== features.feedbackUpvotingEnabled) {
      if (features.audienceQa) {
        hideStayTuned();
        startPolling();
      } else {
        stopPolling = true;
        showStayTuned();
      }
    }
    $questionForm[ features.anonymityEnabled ? 'addClass' : 'removeClass' ]('anonymous-question');
  }

  function getFeatures() {
    oldFeatures = JSON.parse(JSON.stringify(features));
    $.ajax({
      url: userFeatureApi,
      type: 'GET',
      contentType: 'application/json',
      success: function(data) {
        features = data;
        refreshLayout();
      },
      complete: function() {
        return setTimeout(function() {
          getFeatures();
        }, 5000);
      }
    });
  }

  function showHideHeader() {
    var header = getParameterByName('h');
    if (isNaN(Number(header)) || Number(header) === 0) {
      $('.grid-head').hide();
    }
  }

  function setLinkColors() {
    var group = getParameterByName('group');
    if (group) {
      if (group === 'rave') {
        $('.nav-tabs').addClass('rave-tabs');
      } else {
        $('body').addClass('style-' + group);
      }
    }
  }

  function getAuthorEmail() {
    authorEmail = getParameterByName('email');
  }
  
  function getActiveTab() {
    const $activeTab = $('#answerTab a.active');
    let activeTab = 'all';
    switch ($activeTab.attr('id')) {
      case 'pop-tab':
        activeTab = 'popular';
        break;
      case 'myq-tab':
        activeTab = 'myTab';
        break;
    }
    return activeTab;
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
        activeTab === 'all' ? getLatestFeedbackList(false) : getPopularFeedbackList(false);

        switch(activeTab) {
          case 'all':
            getLatestFeedbackList(false);
            break;
          case 'myTab':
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

  function initUI() {
    showHideHeader();
    setLinkColors();
    getAuthorEmail();
    getFeatures();
    if (audienceQaEnabled) {
      startPolling();
    } else {
      showStayTuned();
    }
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
        $('.logged-user .avatar').text(userName[0]);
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
      $('.logged-user .avatar').text(userName[0]);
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

  function addToExpanded(tab, feedbackId, reply) {
    expandedReplies[tab.data('tabName')].push(feedbackId);
  }

  function removeFromExpanded(tab, feedbackId) {
    var index = expandedReplies[tab.data('tabName')].indexOf(feedbackId);
    index !== -1 && expandedReplies[tab.data('tabName')].splice(index, 1);
  }

  $('.answers').on('click', '.admin-answer-head', function(e) {
    e.preventDefault();
    var parent = $(this).parents('.answer');
    var tab =  $(this).parents('.answers');
    if ($(this).hasClass('active')) {
      removeFromExpanded(tab, parent.data('feedbackId'));
    } else {
      if (loadedReplies[parent.data('feedbackId')]) {
        addToExpanded(tab, parent.data('feedbackId'), parent.find('.admin-answer-body').text());
      } else {
        loadReply(parent.data('feedbackId'), function(message) {
          parent.find('.admin-answer-body').text(message);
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
