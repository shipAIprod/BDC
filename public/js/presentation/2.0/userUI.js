var UserUI = (function($, UserS, PollS) {
  'use strict';

  function initialize() {
    setupListeners();
    updateUI();
    PollS.register([{
      name: 'change',
      callback: onPollUpdate
    },
    {
      name: 'newActive',
      callback: onPollUpdate
    }]);
  }

  function setupListeners() {
    // Logo upload
  }

  function updateUI() {
    var phoneNumber = UserS.phoneNumber() + '';
    // Will only work with 10 digit phone numbers
    phoneNumber = '(' + phoneNumber.substring(0, 3) + ') ' + phoneNumber.substring(3, 6) + '-' + phoneNumber.substring(6);
    $('.phone-number').text(phoneNumber);
    $('.web-endpoint').text(UserS.accountName());
    var logo = UserS.logo();
    if(logo) {
      var $userLogo;
      var append = true;
      $('#swiftlogo').hide();
      if($('.presentation__logo .user-logo').length) {
        $userLogo = $('.presentation__logo .user-logo');
        append = false;
      } else {
        $userLogo = $('.templates .user-logo');
      }
      $userLogo.attr('src', logo);
      if(append) {
        $('.presentation__logo').append($userLogo);
      }
    }
  }

  function onPollUpdate() {
    var mediumsEnabled = PollS.mediumState();
    if(mediumsEnabled.sms) {
      $('.vote-by-sms').show();
      $('.presentation__intro').addClass('presentation__intro--text');
    } else {
      $('.vote-by-sms').hide();
    }
    if(mediumsEnabled.web) {
      $('.vote-by-web').show();
      $('.presentation__intro').removeClass('presentation__intro--text');
    } else {
      $('.vote-by-web').hide();
    }
    if(!mediumsEnabled.sms || !mediumsEnabled.web) {
      $('.presentation__vote .delimit').hide();
    } else {
      $('.presentation__vote .delimit').show();
    }
  }

  return {
    init: initialize
  };
})(jQuery, UserStore, PollStore);