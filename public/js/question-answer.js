$(document).ready(function($) {
  var carouselLoaded = {},
      lastReceived = 0,
      starredTimeStamp = 0,
      carousels = {},
      notifyNewFeedback = false,
      listType = 'all',
      isSingleView = false,
      accountName = '',
      initialized = {
        all: {
          single: false,
          multi: false
        },
        starred: {
          single: false,
          multi: false
        }
      },
      getAllFeedbacks = throttle(_getAllFeedbacks, 500),
      getStarredFeedbacks = throttle(_getStarredFeedbacks, 500);

  function getAccountName() {
    var fullPath = window.location.pathname,
        start = fullPath.indexOf('/questionAnswer/') + '/questionAnswer/'.length;
    if (fullPath.lastIndexOf('/') > start) {
      accountName = fullPath.substring(start, fullPath.lastIndexOf('/'));
    } else {
      accountName = fullPath.substring(start);
    }
  }

  function initializeCarousel() {
    $('.polls-' + listType).find('.list-questions-single').owlCarousel({
      singleItem: true,
      autoPlay: false,
      navigation: false,
      paginationSpeed: 800,
      slideSpeed: 800,
      rewindNav: false,
      navigationText: ['<i class="icon-arrow"></i>', '<i class="icon-arrow"></i>']
    });

    carousels[listType] = $('.polls-' + listType).find('.list-questions-single').data('owlCarousel');
    $('.polls-' + listType).find('.btn-qslideprev').on('click', function(e) {
      e.preventDefault();
      carousels[listType].prev();
    });

    $('.polls-' + listType).find('.btn-qslidenext').on('click', function(e) {
      e.preventDefault();
      carousels[listType].next();
    });
  }

  function constructAnswerDate(receivedTimeStamp) {
    var timestamp = new Date(),
      diff = timestamp - receivedTimeStamp,
      days = Math.floor(diff / 86400000),
      hours = Math.floor((diff % 86400000) / 3600000),
      mins = Math.round(((diff % 86400000) % 3600000) / 60000),
      daysStr = days ? days + ' days ' : '',
      hourStr = hours ? hours + ' hours ' : '';
    return  daysStr + hourStr + mins + ' mins ago';
  }

  function showNewItems() {
    if(!isSingleView) return;
    carousels[listType] && carousels[listType].reinit();
    $('.owl-carousel .single-question').filter(':hidden').slideDown();
  }

  var showNotification = debounce(function() {
    if (notifyNewFeedback) return;
    notifyNewFeedback = true;
    $('.notifications').show();
  }, 3000, true);

  function drawAnswers(data, dataType) {
    var $multiQuestionRow = null,
      $singleQuestionRow = null,
      $multiQuestionContainer = $('<div/>'),
      $singleQuestionContainer = $('<div/>'),
      timestamp = new Date(),
      $parentMulti = $('.polls-' + dataType).find('.list-questions'),
      $parentSingle = $('.polls-' + dataType).find('.list-questions-single');
    data.forEach(function(item) {
      $multiQuestionRow = $('#template .multi-question').clone();
      $singleQuestionRow = $('#template .single-question').clone();
      $multiQuestionRow.find('.answer').text(item.message);
      $multiQuestionRow.find('.question-timestamp').text(constructAnswerDate(item.receivedTimeStamp));
      $multiQuestionRow.find('.question-timestamp').attr('receivedTimeStamp', item.receivedTimeStamp);
      $singleQuestionRow.find('.answer').text(item.message);
      $singleQuestionRow.find('.question-timestamp').text(constructAnswerDate(item.receivedTimeStamp));
      $singleQuestionRow.find('.question-timestamp').attr('receivedTimeStamp', item.receivedTimeStamp);

      $multiQuestionContainer.append($multiQuestionRow);
      $singleQuestionContainer.append($singleQuestionRow);
    });

    if (initialized[listType][isSingleView ? 'single' : 'multi']) {
      $($multiQuestionContainer.html()).hide().prependTo($parentMulti).slideDown();
      $($singleQuestionContainer.html()).hide().prependTo($parentSingle);

      isSingleView && showNotification();
    } else {
      // Initialize
      $parentMulti.prepend($multiQuestionContainer.html());
      $parentSingle.prepend($singleQuestionContainer.html());
      if (!carousels[listType]) {
        initializeCarousel();
        carouselLoaded[listType] = true;
      }
      showNewItems();
      initialized[listType][isSingleView ? 'single' : 'multi'] = true;
    }
  }

  function _getAllFeedbacks() {
    if (!pollInfo.id || !pollInfo.userId) return;
    $.ajax({
      url: apiPath + 'api/v1/questionAnswer/all/' + accountName,
      type: 'GET',
      data: {
        refDateTime: lastReceived,
        order: 'latest',
        pollId: pollInfo.id
      },
      contentType: 'application/json',
      success: function(data) {
        if (data.length) {
          drawAnswers(data, 'all');
          lastReceived = data[0].receivedTimeStamp;
        }
      }
    });
  }

  function _getStarredFeedbacks() {
    if (!pollInfo.id || !pollInfo.userId) return;
    $.ajax({
      url: apiPath + 'api/v1/questionAnswer/starred/' + accountName,
      type: 'GET',
      data: {
        refDateTime: starredTimeStamp,
        order: 'latest',
        pollId: pollInfo.id
      },
      contentType: 'application/json',
      success: function(data) {
        if (data.length) {
          drawAnswers(data, 'starred');
          starredTimeStamp = data[0].starredTimeStamp;
        }
      }
    });
  }

  function updateReceivedDates() {
    $('.list-questions, .list-questions-single').find('.question-timestamp').each(function() {
      $(this).text(constructAnswerDate($(this).attr('receivedTimeStamp')));
    });
  }

  function initializeEvents() {
    /**
     * Turn Single mode on
     */
    $('.btn-single').on('click', function(e) {
      e.preventDefault();

      $('body')
        .removeClass('multi')
        .addClass('single');

      $('.presentation-qa-multi').addClass('hide');
      $('.presentation-nav, .presentation-qa-single').removeClass('hide');

      isSingleView = true;
      if (!carouselLoaded[listType]) {
        initializeCarousel();
        carouselLoaded[listType] = true;
      }
      showNewItems();
    });

    /**
     * Turn Multi mode on
     */
    $('.btn-multi').on('click', function(e) {
      e.preventDefault();

      $('body')
        .removeClass('single')
        .addClass('multi');

      isSingleView = false;
      $('.presentation-qa-single').addClass('hide');
      $('.presentation-nav, .presentation-qa-multi').removeClass('hide');
    });

    /**
     * show new answers in carousel
     */
    $('.notification-content button').on('click', function() {
      showNewItems();
      $('.notifications').hide();
      notifyNewFeedback = false;
    });

    $('.btn-all').on('click', function() {
      listType = 'all';
      $('.polls-starred').hide();
      $('.polls-all').show();
      getAllFeedbacks();
    });

    $('.btn-starred').on('click', function() {
      listType = 'starred';
      $('.polls-all').hide();
      $('.polls-starred').show();
      getStarredFeedbacks();
    });
  }

  getAccountName();
  initializeEvents();
  getAllFeedbacks();

  setInterval(getAllFeedbacks, 3000);
  setInterval(getStarredFeedbacks, 3000);
  setInterval(updateReceivedDates, 60000);
});
