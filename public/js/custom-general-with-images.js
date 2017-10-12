var initAnim = false,
  showingResults = false,
  requestId,
  haveStoryLinkElement = false;

$(document).ready(function($) {
  var optionId;
  //-- Fast click for mobile devices
  FastClick.attach(document.body);

  //-- Preloader
  var canvas = $(".preloader .line")[0],
    context = canvas.getContext("2d");

  context.beginPath();
  context.arc(280, 280, 260, Math.PI * 1.5, Math.PI * 1.6);
  context.strokeStyle = '#fff';
  context.lineWidth = 5;
  context.stroke();

  var loader = $("body").DEPreLoad({

    //-- Drawing circle on load
    OnStep: function(percent) {

      $(".preloader .line").animate({ opacity: 1 });
      $(".preloader .percent").text(percent + "%");

      if (percent > 5) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.beginPath();
        context.arc(130, 130, 110, Math.PI * 1.5, Math.PI * (1.5 + percent / 50), false);
        context.stroke();
      }
    },
    //-- Starting the showcase when loaded
    OnComplete: function() {
      $('.preloader').fadeOut(800, function() {
        if (!pollInfo || !pollInfo.poll_setting.WEBVotingEnabled || !pollInfo.isActive) {
          $('body').removeClass('start').addClass('show-results voting-disabled');
          if (pollInfo && pollInfo.poll_questions && pollInfo.poll_questions.length) {
            $('.question p').text(pollInfo.poll_questions[0].question).show();
          }
        } else {
          init(pollInfo);
          $('.overlay-chart .head .question p').hide();
          $('body').removeClass('show-results voting-disabled').addClass('start');
        }

        setTimeout(function() {
          $('body').addClass('delayedstart');
        }, 500);

      });
    }
  });

  //-- Show Form and Results --//

  $('.list-votesx').on('click', 'a', function(e) {
    e.preventDefault();
    optionId = $(this).closest('.poll-item').attr('data-option');
    $(this).addClass('active');
    $('.vote').submit();
  });

  $("form.vote").on('submit', function(e) {
    e.preventDefault();

    if(!voteLink) return switchToResults();
    if (!optionId) return;

    var self = this,
      action = e.currentTarget.action,
      method = $(this).data('method');

    let tokens = JSON.parse(localStorage.getItem('playPollHashs') || '{}');
    let userCookie = tokens[pollInfo.id];
    fData = new FormData(this);
    fData.append('pollId', requestId);
    fData.append('id', optionId);
    data = {
      'pollId': requestId,
      'id': optionId,
      'userCookie': userCookie,
      'userId': pollInfo.userId
    };
    switchToResults();
    $.ajax({
      url: voteLink,
      type: method,
      data: data,
      success: function(data) {
        //data = JSON.parse(data);
        /*if (data.error && data.error === 'captcha') {
          $('.list-votesx a').removeClass('active');
          alert('Please submit the captcha to proceed.');
          return;
        }*/
      },
      error: switchToResults
    });
    UserVotes.registerVote(voteObj);
  });

  $('.overlay-chart').on('click', '.btn-back', function(e) {
    e.preventDefault();
    initAnim = false;

    $('body').removeClass('show-results');
    $('.list-votesx a').removeClass('active');

    $('.list-resultbars .bar').stop(true, true).animate({ 'width': '5%' }, 500);
    $('.list-resultbars .perc').text('0%');
  });

  function showWidget() {
    if (noActivePoll && !showingResults) {
      $('body').removeClass('show-results');
    }
    hideNoActivePoll();
  }

  function refreshPoll(data) {
    if (data.id !== requestId ||
        data.poll_questions[0].poll_options.length !== $('.list-resultbars .result-item').length ||
        haveStoryLinkSettings(data) !== haveStoryLinkElement) {
      init(data);
    } else {
      updatePoll(data);
    }
    updateVotes();
  }

  function switchToResults() {
    $('body').addClass('show-results');
    setTimeout(initAnimateBars, 1200);
  }

  function showResults(noActivePollMessage) {
    if (showingResults) return;
    showingResults = true;
    $('.overlay .body').prepend('<span class="resultsPageMessage">' + noActivePollMessage + '</span>');
    $('body').addClass('show-results results-only');
    $('.overlay-chart .btn-back').hide();
  }

  function hideResults() {
    if (!showingResults) return;
    showingResults = false;
    $('body').removeClass('show-results results-only');
    $('.overlay-chart .btn-back').show();
    $('.resultsPageMessage').remove();
  }

  function updateVotes() {
    $.get(apiPath + 'api/v1/poll/vote/percentages', {
      id: requestId
    }, function(data) {
      votes = data;
      var bars = $('.list-resultbars .result-item');
      for (var key in data) {
        var optionId = key.match(/\d+/)[0];
        bars.filter('[data-option="' + optionId + '"]')
          .find('.bar')
          .attr('data-perc', data[key]);
      }
      if (initAnim || showingResults) {
        animateBars();
      }
    });
  }

  function initAnimateBars() {
    animateBars();
    setTimeout(function() {
      initAnim = true;
      //showHideCaptcha();
      /*if (!isNaN(parseInt(pollInfo[0].widgetCaptcha)) && parseInt(pollInfo[0].widgetCaptcha) === 1 && grecaptcha && $('#captcha').length) {
          grecaptcha.reset();
      }*/
    }, 700);
  }

  //-- Animate bars function
  //-- Supply data as inline data-perc attribute and run it
  function animateBars() {
    $('.list-resultbars .result-item').each(function() {
      var endvalue = $(this).find('.bar').attr('data-perc') + '%';

      $(this).find('.perc').text(endvalue);
      if (!isIE11) {
        $(this).find('.bar').stop(true, true).animate({ 'width': endvalue }, 1200);
      } else {
        $(this).find('.bar').css({ 'width': endvalue });
      }
    });
  }

  function init(data) {
    // Init
    requestId = data.id;
    $('.preloader h2').text(data.poll_questions[0].question);
    $('.question p').text(data.poll_questions[0].question);
    $('.list-resultbars').empty();
    $('.list-votesx').empty();
    $('.foot').remove();
    haveStoryLinkElement = false;

    if (!data.poll_setting.WEBVotingEnabled || !data.isActive) {
      $('body').removeClass('start').addClass('show-results voting-disabled');
      $('.question p').text(data.poll_questions[0].question).show();
    } else {
      $('.overlay-chart .head .question p').hide();
      $('body').removeClass('show-results results-only voting-disabled').addClass('start');
    }

    var row = null,
      imageBasePath = 'https://s3.amazonaws.com/ballot-upload/';
    var pollOptions = data.poll_questions[0].poll_options;
    for (i = 0; i < pollOptions.length; ++i) {
      $row = $('.templates .poll-item').clone();
      $row.attr('data-option', pollOptions[i].id);
      //$row.find('a span').text(data[j].value);
      $row.find('span').text(pollOptions[i].optionText);
      if(typeof pollOptions[i].optionImage === 'string') {
        $row.find('.poll-item-img img').attr('src', imageBasePath + pollOptions[i].optionImage);
      }
      if(!pollOptions[i].optionImage) {
        $row.find('.poll-item-img').addClass('no-image');
      }
      $('.list-votesx').append($row);
      $row = $('.templates .result-item').clone();
      //if (data[j].WEBVotingEnabled === '1') {
      $row.attr('data-option', pollOptions[i].id);
      $row.find('.name').text(pollOptions[i].optionText);
      if(typeof pollOptions[i].optionImage === 'string') {
        $row.find('.result-item-img img').attr('src', imageBasePath + pollOptions[i].optionImage);
      }
      //} else {
      //    $row.find('.name').text(data[j].label + '. ' + data[j].value);
      //}
      $('.list-resultbars').append($row);
    }

    if (haveStoryLinkSettings(data)) {
      var storyURL = data.poll_setting.WEBStoryLinkURL,
        storyImageURL = '';

      if (!data.poll_setting.WEBStoryLinkURL.startsWith('http')) {
        storyURL = 'http://' + data.poll_setting.WEBStoryLinkURL;
      }
      if (typeof data.poll_setting.WEBStoryLinkImage === 'string' && data.poll_setting.WEBStoryLinkImage.length) {
        storyImageURL = data.poll_setting.WEBStoryLinkImage;
      }

      var footer = '<div class="foot">' +
        '<div class="foot-inner">' +
        '<div class="foot-cta">' +
        '<div class="ctaitem">' +
        '<a href=\'' + storyURL + '\' class=\'btn-ctaitem\' ' +
        'style="text-transform: uppercase">' +
        //'<a href="#" class="btn-ctaitem">' +
        '<div class="ctaitem-img"></div>' +
        '<div class="ctaitem-copy">' + '<p>' + data.poll_setting.WEBStoryLinkText + '</p> </div>' +
        '</a>' +
        '</div>' +
        '</div>' +
        '<div class="foot-branding">' +
        '<div> <a href="#" class="btn btn-back"><i class="icon-arrow"></i>BACK</a> </div>' +
        '<div class="foot-logo">' +
        '<a href="#"> <img src=""> </a>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';
      $('.overlay-chart').append(footer);
      $('.hearst_1 .btn-back .icon-arrow').removeClass('icon-arrow').addClass('icon-arrow-alt');
      haveStoryLinkElement = true;
      if (storyImageURL.length) {
        $('.overlay-chart').find('.ctaitem-img').css('background-image', 'url(' + storyImageURL + ')');
      }
    } else {
      $('.multiple-bold .overlay--scrollable .body, .multiple-bold .overlay--scrollable.overlay-chart .body').css({ 'max-height': '80%', 'top': '58%' });
    }
    //showHideCaptcha();
    backgroundUpdate();
  }

  function haveStoryLinkSettings(data) {
    return typeof data.poll_setting.WEBStoryLinkText === 'string' && data.poll_setting.WEBStoryLinkText.length > 0 &&
           typeof data.poll_setting.WEBStoryLinkURL === 'string' && data.poll_setting.WEBStoryLinkURL.length > 0;
  }

  function updatePoll(data) {
    requestId = data.id;
    var i = 0;
    $('.preloader h2').text(data.poll_questions[0].question);
    $('.question p').text(data.poll_questions[0].question);
    $('.list-resultbars .result-item').each(function() {
      if (!data.poll_questions[0].poll_options[i]) return;
      var option = data.poll_questions[0].poll_options[i++];
      //if (option.WEBVotingEnabled === '1') {
      $(this).find('.name').text(option.optionText);
      //} else {
      //    $(this).find('.name').text(option.label + '. ' + option.value);
      //}
    });
    i = 0;
    $('.list-votesx .poll-item').each(function() {
      if (!data.poll_questions[0].poll_options[i]) return;
      $(this).find('a span').text(data.poll_questions[0].poll_options[i++].optionText);
    });

    // Story Link
    if(haveStoryLinkSettings(data)) {
      var storyURL = data.poll_setting.WEBStoryLinkURL,
          storyImageURL = '';

      if (!data.poll_setting.WEBStoryLinkURL.startsWith('http')) {
        storyURL = 'http://' + data.poll_setting.WEBStoryLinkURL;
      }
      if (typeof data.poll_setting.WEBStoryLinkImage === 'string' && data.poll_setting.WEBStoryLinkImage.length) {
        storyImageURL = data.poll_setting.WEBStoryLinkImage;
      }
      $('.foot .btn-ctaitem').attr('href', storyURL);
      $('.foot .ctaitem-copy p').text(data.poll_setting.WEBStoryLinkText);
      if (storyImageURL.length) {
        $('.foot .ctaitem-img').css('background-image', 'url(' + storyImageURL + ')');
      }
    }
  }

  /*function showHideCaptcha() {
      $.get(activePollInitLink, { 'id': requestId }, function(data) {
          data = JSON.parse(data);
          data.captcha = 2;
          if (parseInt(data.captcha) === 1) {
              $('#captcha').css({ 'visibility': 'visible' });
          } else {
              $('#captcha').css({ 'visibility': 'hidden' });
          }
      });
  }*/

  if(!activePollLink) return;
  setInterval(function() {
    $.get(activePollLink, function(data) {
      pollInfo = data;
      if (!pollInfo || !pollInfo.isActive || !pollInfo.poll_questions.length) {
        if (!pollInfo || !pollInfo.poll_questions.length || (pollInfo.poll_setting && pollInfo.poll_setting.WEBOnPollClosing !== 'result')) {
          showNoActivePoll();
        } else {
          refreshPoll(pollInfo);
          showResults(pollInfo.poll_setting.WEBResultPageText || "Results");
          showWidget();
        }
      } else {
        backgroundUpdate();
        if (showingResults) {
          hideResults();
        } else {
          showWidget();
        }
        refreshPoll(pollInfo);
      }
    });
  }, 1200);
});
