var GeneralConfig = function (SettingsController) {
  var currentSettings = 'poll';
  var settings = {};

  function initializeActoinHandlers() {
    $('a[aria-controls=poll]').on('click', function (e) {
      currentSettings = 'poll';
    });

    $('a[aria-controls=other]').on('click', function (e) {
      currentSettings = 'other';
    });

    $('input[name=check-dark]').on('click', function (e) { // ok
      SettingsController.set('darkMode', e.target.checked);
    });

    $('input[name=check-autostart]').on('click', function (e) { // ok
      SettingsController.set('autostart', e.target.checked);
    });

    $('input[name=check-instructions]').on('click', function (e) { // ok
      SettingsController.set('showInstructions', e.target.checked);
    });

    $('.btn-linechart').on('click', function (e) { // ok
      SettingsController.set('chartType', 'bar');
    });

    $('.btn-columnchart').on('click', function (e) { // ok
      SettingsController.set('chartType', 'column');
    });

    $('.btn-piechart').on('click', function (e) { // ok
      SettingsController.set('chartType', 'pie');
    });

    $('.btn-mcolortheme').on('click', function (e) { // ok
      SettingsController.set('chartColor', 'default');
    });

    $('.btn-bluetheme').on('click', function (e) { // ok
      SettingsController.set('chartColor', 'blue');
    });

    $('.btn-goldtheme').on('click', function (e) { // ok
      SettingsController.set('chartColor', 'gold');
    });

    $('.btn-bwtheme').on('click', function (e) { // ok
      SettingsController.set('chartColor', 'bw');
    });

    $('.btn-greentheme').on('click', function (e) { // ok
      SettingsController.set('chartColor', 'greentheme');
    });

    $('.btn-all').on('click', function (e) { // ok
      SettingsController.set('qaType', 'all');
    });

    $('.btn-currated').on('click', function (e) { // ok
      SettingsController.set('qaType', 'currated');
    });

    $('.btn-list').on('click', function (e) { // ok
      SettingsController.set('presentationStyle', 'list');
    });

    $('.btn-wall').on('click', function (e) { // ok
      SettingsController.set('presentationStyle', 'wall');
    });

    $('.btn-single').on('click', function (e) { // ok
      SettingsController.set('presentationStyle', 'single');
    });
  }

  function uploadSettings() {

  }

  function initialize() {
    initializeActoinHandlers();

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

    var darkMode = SettingsController.get('darkMode');
    var autostart = SettingsController.get('autostart');
    var showInstructions = SettingsController.get('showInstructions');

    $('.fs-checkbox-toggle').each(function (index) {
      if ($(this).find('input[name=check-dark]').length && darkMode !== null) {
        darkMode ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-autostart]').length && autostart !== null) {
        autostart ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      } else if ($(this).find('input[name=check-instructions]').length && showInstructions !== null) {
        showInstructions ? $(this).addClass('fs-checkbox-checked') : $(this).removeClass('fs-checkbox-checked');
      }
    });
  }

  return {
    init: initialize,
  };
}(SettingsController);
