var QAConfig = function(SettingsController, Config, storage) {
  'use strict';

  var isGeneral = false;
  var pollId;
  var qaPoll = 'qaPoll';

  function initializeActionHandlers() {
    $('.btn-mcolortheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === qaPoll)) {
        SettingsController.set('qaTheme', 'default');
      }
    });

    $('.btn-bluetheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === qaPoll)) {
        SettingsController.set('qaTheme', 'bluetheme');
      }
    });

    $('.btn-goldtheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === qaPoll)) {
        SettingsController.set('qaTheme', 'goldtheme');
      }
    });

    $('.btn-bwtheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === qaPoll)) {
        SettingsController.set('qaTheme', 'bwtheme');
      }
    });

    $('.btn-greentheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === qaPoll)) {
        SettingsController.set('qaTheme', 'greentheme');
      }
    });

    $('.btn-all').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('qaFeedbackType', 'all');
    });

    $('.btn-currated').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('qaFeedbackType', 'starred');
    });

    $('.btn-list').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('qaType', 'list');
    });

    $('.btn-wall').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('qaType', 'wall');
    });

    $('.btn-single').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('qaType', 'single');
    });
  }

  function updateSettings() {
    if(SettingsController.get('qaFeedbackType')) {
      if (SettingsController.get('qaFeedbackType') === 'all') {
        $('.btn-all').addClass('active');
        $('.btn-currated').removeClass('active');
      } else {
        $('.btn-currated').addClass('active');
        $('.btn-all').removeClass('active');
      }
    }

    $('.qa-type a').removeClass('active');

    switch (SettingsController.get('qaType')) {
      case 'wall':
        $('.btn-wall').addClass('active');
        break;
      case 'single':
        $('.btn-single').addClass('active');
        break;
      case 'list':
      default:
        $('.btn-list').addClass('active');
        break;
    }

    if (!isGeneral || Config.currentTab() === qaPoll) {
      $('.list-colordots a').removeClass('active');

      switch (SettingsController.get('qaTheme')) {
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
