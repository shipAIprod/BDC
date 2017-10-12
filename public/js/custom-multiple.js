var initAnim = false,
  haveStoryLinkElement = false;

$(document).ready(function() {
  View.init();
  preloader();

  if (!activePollLink) return;
  setInterval(function() {
    refreshView();
  }, 1200);
});

//-- Show Form and Results --//
$('.voting-options').on('click', 'a', function(e) {
  e.preventDefault();
  if (!voteLink) return;
  $(this).addClass('active');
  switchToResults();
  Poll.vote($(this).closest('.poll-item').attr('data-option'));
});

$('.overlay-chart').on('click', '.btn-back', function(e) {
  e.preventDefault();
  initAnim = false;

  $('body').removeClass('show-results');
  $('.voting-options a').removeClass('active');

  $('.list-resultbars .bar').stop(true, true).animate({ 'width': '5%' }, 500);
  $('.list-resultbars .perc').text('0%');
});

function preloader() {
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
          init();
          $('.overlay-chart .head .question p').hide();
          $('body').removeClass('show-results voting-disabled').addClass('start');
        }

        setTimeout(function() {
          $('body').addClass('delayedstart');
        }, 500);

      });
    }
  });
}

function showView() {
  if (!View.isActive() && !View.showingResults()) {
    $('body').removeClass('show-results');
  }
  View.setActive();
}

function refreshPoll() {
  if (Poll.isNewPoll(pollInfo.id) ||
    pollInfo.poll_questions[0].poll_options.length !== $('.list-resultbars .result-item').length ||
    haveStoryLinkSettings() !== haveStoryLinkElement) {
    init();
  } else {
    updatePoll();
  }
  updateVotes();
}

function switchToResults() {
  $('body').addClass('show-results');
  setTimeout(initAnimateBars, 1200);
}

function showResults(noActivePollMessage) {
  if (View.showingResults()) return;
  View.showResults();
  $('.overlay .body').prepend('<span class="resultsPageMessage">' + noActivePollMessage + '</span>');
  $('body').addClass('show-results results-only');
  $('.overlay-chart .btn-back').hide();
}

function hideResults() {
  if (!View.showingResults()) return;
  View.hideResults();
  $('body').removeClass('show-results results-only');
  $('.overlay-chart .btn-back').show();
  $('.resultsPageMessage').remove();
}

function updateVotes() {
  Poll.results(function(err, data) {
    var bars = $('.list-resultbars .result-item');
    for (var key in data) {
      var optionId = key.match(/\d+/)[0];
      bars.filter('[data-option="' + optionId + '"]')
        .find('.bar')
        .attr('data-perc', data[key]);
    }
    if (initAnim || View.showingResults()) {
      animateBars();
    }
  });
}

function initAnimateBars() {
  animateBars();
  setTimeout(function() {
    initAnim = true;
    /*if (!isNaN(parseInt(pollInfo[0].widgetCaptcha)) && parseInt(pollInfo[0].widgetCaptcha) === 1 && grecaptcha && $('#captcha').length) {
      showHideCaptcha();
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
    if (!View.isIE11) {
      $(this).find('.bar').stop(true, true).animate({ 'width': endvalue }, 1200);
    } else {
      $(this).find('.bar').css({ 'width': endvalue });
    }
  });
}

function init() {
  // Init
  $('.preloader h2').text(pollInfo.poll_questions[0].question);
  $('.question p').text(pollInfo.poll_questions[0].question);
  $('.list-resultbars').empty();
  $('.voting-options').empty();
  $('.foot').remove();
  haveStoryLinkElement = false;

  if (!pollInfo.poll_setting.WEBVotingEnabled || !pollInfo.isActive) {
    $('body').removeClass('start').addClass('show-results voting-disabled');
    $('.question p').text(pollInfo.poll_questions[0].question).show();
  } else {
    $('.overlay-chart .head .question p').hide();
    $('body').removeClass('show-results results-only voting-disabled').addClass('start');
  }

  var pollOptions = pollInfo.poll_questions[0].poll_options,
      $row = null,
      imageBasePath = 'https://s3.amazonaws.com/ballot-upload/';
  for (i = 0; i < pollOptions.length; ++i) {
    $row = $('.templates .poll-item').clone();
    $row.attr('data-option', pollOptions[i].id);
    if($row.find('a .poll-item-img').length) {
      $row.find('span').text(pollOptions[i].optionText);
    } else {
      $row.find('a').text(pollOptions[i].optionText);
    }

    if(typeof pollOptions[i].optionImage === 'string') {
      $row.find('.poll-item-img img').attr('src', imageBasePath + pollOptions[i].optionImage);
    } else {
      $row.find('.poll-item-img').addClass('no-image');
    }
    $('.voting-options').append($row);
    $row = $('.templates .result-item').clone();
    $row.attr('data-option', pollOptions[i].id);
    $row.find('.name').text(pollOptions[i].optionText);
    if(typeof pollOptions[i].optionImage === 'string') {
      $row.find('.result-item-img img').attr('src', imageBasePath + pollOptions[i].optionImage);
    } else {
      $row.find('.result-item-img').addClass('no-image');
    }
    $('.list-resultbars').append($row);
  }

  if (haveStoryLinkSettings()) {
    var storyURL = pollInfo.poll_setting.WEBStoryLinkURL,
      storyImageURL = '';

    if (!pollInfo.poll_setting.WEBStoryLinkURL.startsWith('http')) {
      storyURL = 'http://' + pollInfo.poll_setting.WEBStoryLinkURL;
    }
    if (typeof pollInfo.poll_setting.WEBStoryLinkImage === 'string' && pollInfo.poll_setting.WEBStoryLinkImage.length) {
      storyImageURL = pollInfo.poll_setting.WEBStoryLinkImage;
    }

    var footer = '<div class="foot">' +
      '<div class="foot-inner">' +
      '<div class="foot-cta">' +
      '<div class="ctaitem">' +
      '<a href=\'' + storyURL + '\' class=\'btn-ctaitem\' ' +
      'style="text-transform: uppercase">' +
      //'<a href="#" class="btn-ctaitem">' +
      '<div class="ctaitem-img"></div>' +
      '<div class="ctaitem-copy">' + '<p>' + pollInfo.poll_setting.WEBStoryLinkText + '</p> </div>' +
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
    $('.hearst_1 .btn-back .icon-arrow, .hearst_2 .btn-back .icon-arrow').removeClass('icon-arrow').addClass('icon-arrow-alt');
    haveStoryLinkElement = true;
    if (storyImageURL.length) {
      $('.overlay-chart').find('.ctaitem-img').css('background-image', 'url(' + storyImageURL + ')');
    }
  } else {
    $('.multiple-bold .overlay--scrollable .body, .multiple-bold .overlay--scrollable.overlay-chart .body').css({ 'max-height': '80%', 'top': '58%' });
  }

  //showHideCaptcha();
}

function haveStoryLinkSettings() {
  return typeof pollInfo.poll_setting.WEBStoryLinkText === 'string' && pollInfo.poll_setting.WEBStoryLinkText.length > 0 &&
    typeof pollInfo.poll_setting.WEBStoryLinkURL === 'string' && pollInfo.poll_setting.WEBStoryLinkURL.length > 0;
}

function updatePoll() {
  var i = 0;
  $('.preloader h2').text(pollInfo.poll_questions[0].question);
  $('.question p').text(pollInfo.poll_questions[0].question);
  $('.list-resultbars .result-item').each(function() {
    if (!pollInfo.poll_questions[0].poll_options[i]) return;
    var option = pollInfo.poll_questions[0].poll_options[i++];
    $(this).find('.name').text(option.optionText);
  });
  i = 0;
  $('.voting-options .poll-item').each(function() {
    if (!pollInfo.poll_questions[0].poll_options[i]) return;
    var option = pollInfo.poll_questions[0].poll_options[i++];
    if($(this).find('a .poll-item-img').length) {
      $(this).find('span').text(option.optionText);
    } else {
      $(this).find('a').text(option.optionText);
    }
  });

  // Story Link
  if (haveStoryLinkSettings()) {
    var storyURL = pollInfo.poll_setting.WEBStoryLinkURL,
      storyImageURL = '';

    if (!pollInfo.poll_setting.WEBStoryLinkURL.startsWith('http')) {
      storyURL = 'http://' + pollInfo.poll_setting.WEBStoryLinkURL;
    }
    if (typeof pollInfo.poll_setting.WEBStoryLinkImage === 'string' && pollInfo.poll_setting.WEBStoryLinkImage.length) {
      storyImageURL = pollInfo.poll_setting.WEBStoryLinkImage;
    }
    $('.foot .btn-ctaitem').attr('href', storyURL);
    $('.foot .ctaitem-copy p').text(pollInfo.poll_setting.WEBStoryLinkText);
    if (storyImageURL.length) {
      $('.foot .ctaitem-img').css('background-image', 'url(' + storyImageURL + ')');
    }
  }
}

/*
function showHideCaptcha() {
  $.get(activePollInitLink, { 'id': requestId }, function(data) {
    data = JSON.parse(data);
    if (parseInt(data.captcha) === 1) {
      $('#captcha').css({ 'visibility': 'visible' });
    } else {
      $('#captcha').css({ 'visibility': 'hidden' });
    }
  });
}
*/

function refreshView() {
  Poll.updateModel(function() {
    if (!pollInfo || !pollInfo.isActive || !pollInfo.poll_questions.length) {
      if (!pollInfo || !pollInfo.poll_questions.length || (pollInfo.poll_setting && pollInfo.poll_setting.WEBOnPollClosing !== 'result')) {
        View.setInactive();
      } else {
        refreshPoll(pollInfo);
        showResults(pollInfo.poll_setting.WEBResultPageText || "Results");
        showView();
      }
    } else {
      View.setBackground();
      if (View.showingResults()) {
        hideResults();
      } else {
        showView();
      }
      refreshPoll(pollInfo);
    }
  });
}
