var PollConfig = function(SettingsController, Config, storage) {
  'use strict';

  var isGeneral = false;
  var pollId;
  var optionedPoll = 'optionedPoll';

  function initializeActionHandlers() {
    $('input[name=check-instructions]').on('click', function(e) {
      SettingsController.set('showInstructions', e.target.checked);
    });

    $('.btn-linechart').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('chartType', 'bar');
    });

    $('.btn-columnchart').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('chartType', 'column');
    });

    $('.btn-piechart').on('click', function(e) {
      e.preventDefault();
      SettingsController.set('chartType', 'pie');
    });

    $('.btn-mcolortheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionedPoll)) {
        SettingsController.set('chartColor', 'default');
      }
    });

    $('.btn-bluetheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionedPoll)) {
        SettingsController.set('chartColor', 'blue');
      }
    });

    $('.btn-goldtheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionedPoll)) {
        SettingsController.set('chartColor', 'gold');
      }
    });

    $('.btn-bwtheme').on('click', function(e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionedPoll)) {
        SettingsController.set('chartColor', 'bw');
      }
    });
  }

  function updateSettings() {
    var darkMode = SettingsController.get('darkMode');
    var showInstructions = SettingsController.get('showInstructions');

    $('.fs-checkbox-toggle').each(function(index) {
      if ($(this).find('input[name=check-dark]').length && darkMode !== null) {
        darkMode ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-instructions]').length && showInstructions !== null) {
        showInstructions ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      }
    });

    $('.chart-type .btn').removeClass('active');

    switch (SettingsController.get('chartType')) {
      case 'column':
        $('.btn-columnchart').addClass('active');
        break;
      case 'bar':
        $('.btn-linechart').addClass('active');
        break;
      case 'pie':
      default:
        $('.btn-piechart').addClass('active');
        break;
    }

    if (!isGeneral || Config.currentTab() === optionedPoll) {
      $('.list-colordots a').removeClass('active');

      switch (SettingsController.get('chartColor')) {
        case 'blue':
          $('.btn-bluetheme').addClass('active');
          break;
        case 'gold':
          $('.btn-goldtheme').addClass('active');
          break;
        case 'bw':
          $('.btn-bwtheme').addClass('active');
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
