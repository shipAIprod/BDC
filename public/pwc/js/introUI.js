var IntroUI = (function($, UserS, PollS) {
  'use strict';

  function initialize() {
    setupUI();
    setupListeners();
    PollS.register([{
      name: 'change',
      callback: onPollUpdate
    },
    {
      name: 'newActive',
      callback: onPollUpdate
    }]);
  }

  function onPollUpdate() {
    var optionTexts = PollS.options();
    for(var i = 0; i < optionTexts.length; ++i) {
      $('.table-intro .option' + i).text(optionTexts[i]);
    }
  }

  function setupUI() {
    $('.phone-number').text(UserS.formattedPhoneNumber());
    $('.web-endpoint').text(UserS.accountName());
  }

  function setupListeners() {
    $(window).keydown(function(e) {
      // If 'i' is pressed
      if (e.which === 73) {
        $('body').toggleClass('introactive');
      }
    });

    // Show intro
    $('.btn-intro').on('click', function(e) {
      e.preventDefault();

      $('body').addClass('introactive');
    });

    // Close intro
    $('.btn-closeintro').on('click', function(e) {
      e.preventDefault();
      $('body').removeClass('introactive introvisible');
    });
  }

  return {
    init: initialize
  };

})(jQuery, UserStore, PollStore);