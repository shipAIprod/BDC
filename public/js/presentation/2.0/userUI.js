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
    $('.logo-upload').on('change', function(e) {
      if(!e.target.files.length) return;
      if(UserS.uploading()) {
        return notifyUser('Logo upload in progress, please wait', {
          type: 'warning',
          timeout: true
        });
      }
      var self = this;
      $('.progress-bar').removeClass('progress-bar-success progress-bar-failed').css({width: '0%'});
      UserS.newLogo(e.target.files[0], function(progress) {
        $('.progress-bar').css({width: progress + '%'});
      }, function(err) {
        if(err) {
          if(err.code && err.code === 'SIZE_LIMIT') {
            notifyUser('Please ensure your image is under ' + UserS.getUploadFileSizeLimit() + 'MB');
          } else {
            $('.progress-bar').addClass('progress-bar-failed');
            notifyUser('Please check your image file type and try again');
          }
        } else {
          $('.progress-bar').addClass('progress-bar-success');
          notifyUser('Logo was successfully uploaded', {
            timeout: true,
            type: 'success'
          });
          $(self).val('');
          var logo = UserS.logo();
          logo && setLogo(logo);
        }
      });
    });
  }

  function notifyUser(message, options) {
    options = options || {};
    var notification = {
      type: 'error',
      theme: 'relax',
      text: message
    };
    if(options.timeout) {
      notification.timeout = 5000;
    }
    if(options.type) {
      notification.type = options.type;
    }
    new Noty(notification).show();
  }

  function setLogo(logo) {
    var $userLogo;
    var append = true;
    $('.swiftlogo').hide();
    if($('.presentation__logo .user-logo').length) {
      $userLogo = $('.presentation__logo .user-logo');
      append = false;
    } else {
      $userLogo = $('.templates .user-logo');
    }
    $userLogo.attr('src', logo);
    $('.logobox-logo img').attr('src', logo);
    if(append) {
      $('.presentation__logo').append($userLogo);
    }
  }

  function updateUI() {
    var phoneNumber = UserS.phoneNumber() + '';
    // Will only work with 10 digit phone numbers
    phoneNumber = '(' + phoneNumber.substring(0, 3) + ') ' + phoneNumber.substring(3, 6) + '-' + phoneNumber.substring(6);
    $('.phone-number').text(phoneNumber);
    $('.web-endpoint').text(UserS.accountName());
    var logo = UserS.logo();
    logo && setLogo(logo);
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