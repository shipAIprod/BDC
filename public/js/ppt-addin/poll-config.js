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

    $('a.btn-theme').on('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      var $target = $(e.target).hasClass('circle') ? $(e.target).parent('.btn-theme') : $(e.target);
      var themeName = $target.data('theme');
      if (!isGeneral || (isGeneral && Config.currentTab() === optionedPoll)) {
        SettingsController.set('chartColor', themeName);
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
      var themeName = SettingsController.get('chartColor');
      $('.poll-type a.btn-theme').each(function() {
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
