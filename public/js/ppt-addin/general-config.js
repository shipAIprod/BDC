var GeneralConfig = function(SettingsController, storage, WCConfig, QAConfig, PollConfig, Config, addIn, request, UiNotification) {
  'use strict';

  function initializeActionHandlers() {
    $('.poll-tab').on('click', function(e) {
      PollConfig.updateSettings();
    });

    $('.open-ended-tab').on('click', function(e) {
      QAConfig.updateSettings();
    });

    $('.word-cloud-tab').on('click', function(e) {
      WCConfig.updateSettings();
    });

    $('.btn-add').on('click', function(e) {
      e.preventDefault();
      var pollId = storage.get('currentPollId', true);
      if (googleSlidesReady()) {
        PostMessage.send({'insert': true, href: urls.serverOrigin + urls.presentation + '?id=' + pollId + '&ppt=1'}, 'https://docs.google.com');
      } else {
        addIn.next(urls.presentation + '?id=' + pollId + '&ppt=1');
      }
    });

    $('input[name=check-dark]').on('click', function(e) {
      SettingsController.set('darkMode', e.target.checked);
    });

    $('input[name=show-audience]').on('click', function(e) {
      SettingsController.set('showAudience', e.target.checked);
    });

    $('input[name=check-autostart]').on('click', function(e) {
      SettingsController.set('autostart', e.target.checked);
    });

    $('input[name=check-instructions]').on('click', function(e) {
      SettingsController.set('showInstructions', e.target.checked);
    });

    $('.logo-upload').on('change', function(e) {
      $('.progress-bar').css({ width: '0%' });
      if (!e.target.files.length) return;
      SettingsController.uploadLogo(
        e.target.files[0],
        function(progress) {
          $('.progress-bar').css({ width: progress + '%' });
        },
        function(err) {
          if (err) {
            UiNotification.new('Upload failed', {
              type: 'error',
              timeout: true,
            });
          }
        });
    });
  }

  function updateLogoUI() {
    var logo = SettingsController.logo();

    $('.site-logo').css('visibility', 'visible');
    if (logo) {
      $('#logo').attr('src', logo);
      $('.logo-dj-svg').hide();
      $('.user-logo').attr('src', logo).show();
    } else {
      $('.logo-dj-svg').show();
      $('.user-logo').hide();
    }
  }

  function updateSettings() {
    var darkMode = SettingsController.get('darkMode');
    var autostart = SettingsController.get('autostart');
    var showInstructions = SettingsController.get('showInstructions');
    var showAudienceTotal = SettingsController.get('showAudience');

    $('.fs-checkbox-toggle').each(function(index) {
      if ($(this).find('input[name=check-dark]').length && darkMode !== null) {
        darkMode ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-autostart]').length && autostart !== null) {
        autostart ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-instructions]').length && showInstructions !== null) {
        showInstructions ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=show-audience]').length && showAudienceTotal !== null) {
        showAudienceTotal ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      }
    });
  }

  function initialize() {
    initializeActionHandlers();
    updateSettings();
    setInterval(updateLogoUI, 3000);
  }

  return {
    init: initialize,
  };
}(SettingsController, BrowserStorage, WCConfig, QAConfig, PollConfig, Config, AddIn, SecureRequest, UiNotification);
