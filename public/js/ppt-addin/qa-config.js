var QaConfig = function(SettingsController, Config) {
  'use strict';

  var isGeneral = false;

  function initializeActionHandlers() {
    $('.btn-add').on('click', function (e) {
      e.preventDefault();
      location.href = urls.presentation + '?id=' + pollId;
    });

    $('input[name=check-dark]').on('click', function (e) {
      SettingsController.set('darkMode', e.target.checked);
    });

    $('.btn-mcolortheme').on('click', function (e) {
      console.log('color');
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === 'other')) {
        SettingsController.set('qaTheme', 'default');
      }
    });

    $('.btn-bluetheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === 'other')) {
        SettingsController.set('qaTheme', 'bluetheme');
      }
    });

    $('.btn-goldtheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === 'other')) {
        SettingsController.set('qaTheme', 'goldtheme');
      }
    });

    $('.btn-bwtheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === 'other')) {
        SettingsController.set('qaTheme', 'bwtheme');
      }
    });

    $('.btn-greentheme').on('click', function (e) {
      e.preventDefault();
      if (!isGeneral || (isGeneral && Config.currentTab() === 'other')) {
        SettingsController.set('qaTheme', 'greentheme');
      }
    });

    $('.btn-all').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('qaFeedbackType', 'all');
    });

    $('.btn-currated').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('qaFeedbackType', 'starred');
    });

    $('.btn-list').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('qaType', 'list');
    });

    $('.btn-wall').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('qaType', 'wall');
    });

    $('.btn-single').on('click', function (e) {
      e.preventDefault();
      SettingsController.set('qaType', 'single');
    });
  }

  function uploadSettings() {
    var darkMode = SettingsController.get('darkMode');

    $('.fs-checkbox-toggle').each(function (index) {
      if ($(this).find('input[name=check-dark]').length && darkMode !== null) {
        darkMode ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      }
    });

    if (SettingsController.get('qaFeedbackType') === 'all') {
      $('.btn-all').addClass('active');
      $('.btn-currated').removeClass('active');
    } else {
      $('.btn-currated').addClass('active');
      $('.btn-all').removeClass('active');
    }

    switch (SettingsController.get('qaType')) {
      case 'wall':
        $('.btn-wall').addClass('active');
        $('.btn-single').removeClass('active');
        $('.btn-list').removeClass('active');
        break;
      case 'single':
        $('.btn-single').addClass('active');
        $('.btn-wall').removeClass('active');
        $('.btn-list').removeClass('active');
        break;
      case 'list':
      default:
        $('.btn-list').addClass('active');
        $('.btn-single').removeClass('active');
        $('.btn-wall').removeClass('active');
        break;
    }

    if (!isGeneral || Config.currentTab() === 'other') {
      switch (SettingsController.get('qaTheme')) {
        case 'bluetheme':
          $('.btn-bluetheme').addClass('active');
          $('.btn-mcolortheme').removeClass('active');
          $('.btn-goldtheme').removeClass('active');
          $('.btn-bwtheme').removeClass('active');
          $('.btn-greentheme').removeClass('active');
          break;
        case 'goldtheme':
          $('.btn-goldtheme').addClass('active');
          $('.btn-mcolortheme').removeClass('active');
          $('.btn-bluetheme').removeClass('active');
          $('.btn-bwtheme').removeClass('active');
          $('.btn-greentheme').removeClass('active');
          break;
        case 'bwtheme':
          $('.btn-bwtheme').addClass('active');
          $('.btn-mcolortheme').removeClass('active');
          $('.btn-bluetheme').removeClass('active');
          $('.btn-goldtheme').removeClass('active');
          $('.btn-greentheme').removeClass('active');
          break;
        case 'greentheme':
          $('.btn-greentheme').addClass('active');
          $('.btn-bwtheme').removeClass('active');
          $('.btn-mcolortheme').removeClass('active');
          $('.btn-bluetheme').removeClass('active');
          $('.btn-goldtheme').removeClass('active');
          break;
        case 'default':
        default:
          $('.btn-mcolortheme').addClass('active');
          $('.btn-bluetheme').removeClass('active');
          $('.btn-goldtheme').removeClass('active');
          $('.btn-bwtheme').removeClass('active');
          $('.btn-greentheme').removeClass('active');
          break;
      }
    }
  }

  function initialize(generalFlag) {
    isGeneral = generalFlag || false;
    initializeActionHandlers();
    uploadSettings();
  }

  return {
    init: initialize,
    uploadSettings: uploadSettings,
  };
}(SettingsController, Config);
