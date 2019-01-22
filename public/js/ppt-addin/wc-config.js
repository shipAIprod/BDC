var WCConfig = function(SettingsController, Config, storage) {
  'use strict';

  var isGeneral = false;
  var pollId;
  var wcPoll = 'wcPoll';

  function initializeActionHandlers() {
    $('.btn-mcolortheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === wcPoll)) {
        SettingsController.set('wordCloudTheme', 'default');
      }
    });

    $('.btn-bluetheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === wcPoll)) {
        SettingsController.set('wordCloudTheme', 'bluetheme');
      }
    });

    $('.btn-goldtheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === wcPoll)) {
        SettingsController.set('wordCloudTheme', 'goldtheme');
      }
    });

    $('.btn-bwtheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === wcPoll)) {
        SettingsController.set('wordCloudTheme', 'bwtheme');
      }
    });

    $('.btn-greentheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === wcPoll)) {
        SettingsController.set('wordCloudTheme', 'greentheme');
      }
    });
  }

  function updateSettings() {
    if (!isGeneral || Config.currentTab() === wcPoll) {
      $('.list-colordots a').removeClass('active');

      switch (SettingsController.get('wordCloudTheme')) {
        case 'bluetheme':
          $('.btn-bluetheme').addClass('active');
          break;
        case 'goldtheme':
          $('.btn-goldtheme').addClass('active');
          break;
        case 'bwtheme':
          $('.btn-bwtheme').addClass('active');
          break;
        case 'greentheme':
          $('.btn-greentheme').addClass('active');
          break;
        case 'default':
        default:
          $('.btn-mcolortheme').addClass('active');
          break;
      }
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
