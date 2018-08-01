var PollConfig = function (SettingsController, Config) {
  'use strict';

  var isGeneral = false;
  var pollId = localStorage.getItem('currentPollId');
  var optionPoll = 'optionPoll';

  function initializeActionHandlers() {
    $('.btn-add').on('click', function (e) {
      e.preventDefault();
      location.href = urls.presentation + '?id=' + pollId;
    });

    $('input[name=check-dark]').on('click', function (e) {
      SettingsController.set('darkMode', e.target.checked);
    });

    $('input[name=check-instructions]').on('click', function (e) {
      SettingsController.set('showInstructions', e.target.checked);
    });

    $('.btn-linechart').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('chartType', 'bar');
    });

    $('.btn-columnchart').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('chartType', 'column');
    });

    $('.btn-piechart').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('chartType', 'pie');
    });

    $('.btn-mcolortheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionPoll)) {
        SettingsController.set('chartColor', 'default');
      }
    });

    $('.btn-bluetheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionPoll)) {
        SettingsController.set('chartColor', 'blue');
      }
    });

    $('.btn-goldtheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionPoll)) {
        SettingsController.set('chartColor', 'gold');
      }
    });

    $('.btn-bwtheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === optionPoll)) {
        SettingsController.set('chartColor', 'bw');
      }
    });
  }

  function updateSettings() {
    var darkMode = SettingsController.get('darkMode');
    var showInstructions = SettingsController.get('showInstructions');

    $('.fs-checkbox-toggle').each(function (index) {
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

    if (!isGeneral || Config.currentTab() === optionPoll) {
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
    isGeneral = generalFlag || false;
    initializeActionHandlers();
    updateSettings();
  }

  return {
    init: initialize,
    updateSettings: updateSettings,
  };
}(SettingsController, Config);
