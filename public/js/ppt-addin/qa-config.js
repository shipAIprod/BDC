var QAConfig = function(SettingsController, Config, storage) {
  'use strict';

  var isGeneral = false;
  var pollId;
  var qaPoll = 'qaPoll';

  function initializeActionHandlers() {
    $('a.btn-theme').on('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      var $target = $(e.target).hasClass('circle') ? $(e.target).parent('.btn-theme') : $(e.target);
      var themeName = $target.data('theme');
      if (!isGeneral || (isGeneral && Config.currentTab() === qaPoll)) {
        SettingsController.set('qaTheme', themeName);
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
      var themeName = SettingsController.get('qaTheme');
      $('.qa-type a.btn-theme').each(function() {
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
