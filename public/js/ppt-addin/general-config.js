var GeneralConfig = function (SettingsController, QaConfig, PollConfig, Config, request, UiNotification) {
  'use strict';

  function initializeActionHandlers() {
    $('.poll-tab').on('click', function (e) {
      PollConfig.updateSettings();
    });

    $('.other-tab').on('click', function (e) {
      QaConfig.updateSettings();
    });

    $('input[name=check-dark]').on('click', function (e) {
      SettingsController.set('darkMode', e.target.checked);
    });

    $('input[name=check-autostart]').on('click', function (e) {
      SettingsController.set('autostart', e.target.checked);
    });

    $('input[name=check-instructions]').on('click', function (e) {
      SettingsController.set('showInstructions', e.target.checked);
    });

    $('.logo-upload').on('change', function (e) {
      $('.progress-bar').css({width: '0%'});
      if(!e.target.files.length) return;
      SettingsController.uploadLogo(
        e.target.files[0],
        function(progress) {
          $('.progress-bar').css({width: progress + '%'});
        },
        function (err) {
          if (err) {
            UiNotification.new('Upload failed', {
              type: 'error',
              timeout: true,
            });
          }
          updateLogoUI();
        });
    });
  }

  function updateLogoUI() {
    var logo = SettingsController.logo();

    if(logo) {
      $('#logo').attr('src', logo);
      $('.logo-swift-svg').hide();
      $('.user-logo').attr('src', logo).show();
    } else {
      $('.logo-swift-svg').show();
      $('.user-logo').hide();
    }
  }

  function updateSettings() {
    var darkMode = SettingsController.get('darkMode');
    var autostart = SettingsController.get('autostart');
    var showInstructions = SettingsController.get('showInstructions');

    $('.fs-checkbox-toggle').each(function (index) {
      if ($(this).find('input[name=check-dark]').length && darkMode !== null) {
        darkMode ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-autostart]').length && autostart !== null) {
        autostart ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-instructions]').length && showInstructions !== null) {
        showInstructions ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      }
    });
  }

  function initialize() {
    initializeActionHandlers();
    updateSettings();
    updateLogoUI();
  }

  return {
    init: initialize,
  };
}(SettingsController, QaConfig, PollConfig, Config, SecureRequest, UiNotification);
