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
      callback: onPollNew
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
    //PollS.isWebEnabled(); $('.vote-by-sms').hide();
  }

  function onPollNew() {
    //PollS.isWebEnabled(); $('.vote-by-sms').hide();
  }

  return {
    init: initialize
  };
})(jQuery, UserStore, PollStore);