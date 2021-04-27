var WCConfig = function(SettingsController, Config, storage) {
  'use strict';

  var isGeneral = false;
  var pollId;
  var wcPoll = 'wcPoll';

  function initializeActionHandlers() {
    $('a.btn-theme').on('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      var $target = $(e.target).hasClass('circle') ? $(e.target).parent('.btn-theme') : $(e.target);
      var themeName = $target.data('theme');
      if (!isGeneral || (isGeneral && Config.currentTab() === wcPoll)) {
        SettingsController.set('wordCloudTheme', themeName);
      }
    });
  }

  function updateSettings() {
    if (!isGeneral || Config.currentTab() === wcPoll) {
      $('.list-colordots a').removeClass('active');

      var themeName = SettingsController.get('wordCloudTheme');
      $('.wc-type a.btn-theme').each(function() {
        if ($(this).data('theme') === themeName) {
          $(this).addClass('active');
        }
      });
    }
  }

  function initialize(generalFlag) {
    pollId = storage.get('currentPollId', true);
    isGeneral = generalFlag || false;
    initializeActionHandlers();
    updateSettings();
  }

  return {
    init: initialize,
    updateSettings: updateSettings,
  };
}(SettingsController, Config, BrowserStorage);
