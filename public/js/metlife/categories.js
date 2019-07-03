var pollId;
var selectedOptions = 0;

init();

function init() {
  $(document).ready(function() {
    FastClick.attach(document.body);
    $('body').addClass('start');

    pollId = pollInfo.id;
    gamification && gamification.init();
    if (pollInfo && pollInfo.poll_questions &&
      pollInfo.poll_questions[0] &&
      pollInfo.poll_questions[0].poll_options) {
      var options = pollInfo.poll_questions[0].poll_options;
      for (var i = 1; i <= options.length; ++i) {
        $('.vote-' + i).attr('option-id', options[i - 1].id);
      }
    }

    showSelectedOptions();
    setupListeners();
  });
}

function setupListeners() {
  $('.boothlinks .btn').click(function(e) {
    e.preventDefault();
    vote($(this).attr('option-id'));
  });
}

function showSelectedOptions() {
  gamification && gamification.getPolls(function(err, response) {
    if(!response || !response.data || !response.data.length) return;
    var pollIds = [];
    for(var i = 0; i < response.data.length; ++i) {
      pollIds.push(response.data[i].pollId);
    }
    var pollId;
    $('.boothlinks .btn').each(function() {
      //if($(this).find('.logo-double').length) return;
      pollId = Poll.getNextPollIdByOptionId($(this).attr('option-id'));
      if(!pollId || pollIds.indexOf(pollId) === -1) return;
      $(this).addClass('disabled');
      ++selectedOptions;
    });
    thankUser();
  });
}

function thankUser() {
  var message;
  if (selectedOptions === $('.boothlinks .btn').length) {
    if($('body').hasClass('lang-es')) {
      message = '¡Usted está ahora registrado para la oportunidad de ganar un “VIP Giants Experience”! Disfrute del resto de la Expo de Salud y Bienestar.';
      $('.thankyou-end h5').text('Pasaporte Completo!');
    } else {
      message = 'You’ve been entered to win a VIP Giants Experience! Enjoy the rest of the Health and Fitness Expo.';
      $('.thankyou-end h5').text('Passport Complete!');
    }
    $('.thankyou-end p').text(message);
    $('.thankyou-end .thankyou-return').attr('href', gamification.getLink('login') + '?step=2');
    $('.thankyou-end .thankyou-return').text('Close');
    $('.thankyou-end .thankyou-return').show();
    $('.thankyou-end').show();
    $('.thankyou-end').addClass('roll-in');
  }
}

function vote(optionId) {
  Poll.vote({
    optionId: optionId
  }, function() {
    setTimeout(function() {
      if (View.next(optionId) === 'nextLink') {
        window.location.href = Poll.getNextLink(optionId);
      }
    }, 500);
  });
}
