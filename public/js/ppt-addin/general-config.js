var GeneralConfig = function (SettingsController, QaConfig, PollConfig, Config) {
  'use strict';

  function initializeActoinHandlers() {
    $('a[aria-controls=poll]').on('click', function (e) {
      PollConfig.uploadUI();
    });

    $('a[aria-controls=other]').on('click', function (e) {
      QaConfig.uploadUI();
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
      if(!e.target.files.length) return;
      SettingsController.uploadLogo(urls.upload, e.target.files[0], function (err, data) {
        console.log(err);
        console.log(data);
      });
    });
  }

  function uploadSettings() {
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
    initializeActoinHandlers();
    uploadSettings();
  }

  return {
    init: initialize,
  };
}(SettingsController, QaConfig, PollConfig, Config);
