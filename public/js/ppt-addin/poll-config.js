var PollConfig = function (SettingsController, Config) {
  'use strict';

  var isGeneral = false;

  function initializeActoinHandlers() {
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
      if (!isGeneral || (isGeneral && Config.currentSetting() === 'poll')) {
        SettingsController.set('chartColor', 'default');
      }
    });

    $('.btn-bluetheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentSetting() === 'poll')) {
        SettingsController.set('chartColor', 'blue');
      }
    });

    $('.btn-goldtheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentSetting() === 'poll')) {
        SettingsController.set('chartColor', 'gold');
      }
    });

    $('.btn-bwtheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentSetting() === 'poll')) {
        SettingsController.set('chartColor', 'bw');
      }
    });
  }

  function uploadSettings() {
    var darkMode = SettingsController.get('darkMode');
    var showInstructions = SettingsController.get('showInstructions');

    $('.fs-checkbox-toggle').each(function (index) {
      if ($(this).find('input[name=check-dark]').length && darkMode !== null) {
        darkMode ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-instructions]').length && showInstructions !== null) {
        showInstructions ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      }
    });

    switch (SettingsController.get('chartType')) {
      case 'column':
        $('.btn-piechart').remove('active');
        $('.btn-columnchart').addClass('active');
        $('.btn-linechart').removeClass('active');
        break;
      case 'bar':
        $('.btn-piechart').removeClass('active');
        $('.btn-columnchart').removeClass('active');
        $('.btn-linechart').addClass('bar');
        break;
      case 'pie':
      default:
        $('.btn-piechart').addClass('active');
        $('.btn-columnchart').removeClass('active');
        $('.btn-linechart').removeClass('active');
        break;
    }

    if (!isGeneral || Config.currentSetting() === 'poll') {
      switch (SettingsController.get('chartColor')) {
        case 'blue':
          $('.btn-mcolortheme').removeClass('active');
          $('.btn-bluetheme').addClass('active');
          $('.btn-goldtheme').removeClass('active');
          $('.btn-bwtheme').removeClass('active');
          break;
        case 'gold':
          $('.btn-mcolortheme').removeClass('active');
          $('.btn-bluetheme').removeClass('active');
          $('.btn-goldtheme').addClass('active');
          $('.btn-bwtheme').removeClass('active');
          break;
        case 'bw':
          $('.btn-mcolortheme').removeClass('active');
          $('.btn-bluetheme').removeClass('active');
          $('.btn-goldtheme').removeClass('active');
          $('.btn-bwtheme').addClass('active');
          break;
        case 'default':
        default:
          $('.btn-mcolortheme').addClass('active');
          $('.btn-bluetheme').removeClass('active');
          $('.btn-goldtheme').removeClass('active');
          $('.btn-bwtheme').removeClass('active');
          break;
      }
    }
  }

  function initialize(generalFlag) {
    isGeneral = generalFlag || false;
    initializeActoinHandlers();
    uploadSettings();
  }

  return {
    init: initialize,
    uploadUI: uploadSettings,
  };
}(SettingsController, Config);
