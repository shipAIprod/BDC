var UserUI = (function($, UserS, PollS, uiNotification) {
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
        return uiNotification.new('Logo upload in progress, please wait', {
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
            uiNotification.new('Please ensure your image is under ' + UserS.getUploadFileSizeLimit() + 'MB');
          } else {
            $('.progress-bar').addClass('progress-bar-failed');
            uiNotification.new('Please check your image file type and try again');
          }
        } else {
          $('.progress-bar').addClass('progress-bar-success');
          uiNotification.new('Logo was successfully uploaded', {
            timeout: true,
            type: 'success'
          });
          $(self).val('');
        }
      });
    });
  }

  function setLogo(logo) {
    var $userLogo;
    var append = true;
    $('.djlogo').hide();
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
    $('.phone-number').text(UserS.formattedPhoneNumber());
    $('.web-endpoint').text(UserS.eventCode().toUpperCase());
    $('.presentation__votetitle').quickfit({
      max: 18
    });
    setInterval(updateLogoUI, 3000);
  }

  function updateLogoUI() {
    var logo = UserS.logo();
    logo && setLogo(logo);
  }

  function onPollUpdate() {
    var mediumsEnabled = PollS.mediumState();
    $('.presentationmode').removeClass('presentationmode--dual presentationmode--web presentationmode--text presentationmode--dual-feedback presentationmode--text-feedback');
    $('.presentation__intro').removeClass('inactive-intro');
    if(PollS.type() === 'poll' || PollS.type() === 'ranking') {
      if(mediumsEnabled.sms && mediumsEnabled.web) {
        $('.presentationmode').addClass('presentationmode--dual');
        $('.presentation__intro:not(.presentation__intro--dual)').addClass('inactive-intro');
      } else if(mediumsEnabled.web) {
        $('.presentationmode').addClass('presentationmode--web');
        $('.presentation__intro:not(.presentation__intro--web)').addClass('inactive-intro');
      } else if(mediumsEnabled.sms) {
        $('.presentationmode').addClass('presentationmode--text');
        $('.presentation__intro:not(.presentation__intro--sms)').addClass('inactive-intro');
      }
    } else {
      if(mediumsEnabled.sms && mediumsEnabled.web) {
        $('.presentationmode').addClass('presentationmode--dual-feedback');
        $('.presentation__intro:not(.presentation__intro--dual-feedback)').addClass('inactive-intro');
      } else if(mediumsEnabled.web) {
        $('.presentationmode').addClass('presentationmode--web');
        $('.presentation__intro:not(.presentation__intro--web)').addClass('inactive-intro');
      } else if(mediumsEnabled.sms) {
        $('.presentationmode').addClass('presentationmode--text-feedback');
        $('.presentation__intro:not(.presentation__intro--sms-feedback)').addClass('inactive-intro');
      }
    }
    $('.presentation__vote').css({
      visibility: 'visible'
    });
  }

  return {
    init: initialize,
    update: updateUI
  };
})(jQuery, UserStore, PollStore, UiNotification);
