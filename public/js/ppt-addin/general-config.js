var GeneralConfig = function (SettingsController) {
  var currentSettings = 'poll';

  function initializeActoinHandlers() {
    $('a[aria-controls=poll]').on('click', function (e) {
      currentSettings = 'poll';
      console.log(currentSettings);
    });

    $('a[aria-controls=other]').on('click', function (e) {
      currentSettings = 'other';
      console.log(currentSettings);
    });

    $('input[name=check-dark]').on('click', function (e) { // ok
      SettingsController.set('darkMode', e.target.checked);
    });

    $('input[name=check-autostart]').on('click', function (e) { // auto start on slide
      console.log(e.target.checked);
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

    $('.btn-all').on('click', function (e) {
      console.log('all');
    });

    $('.btn-currated').on('click', function (e) {
      console.log('currated');
    });

    $('.btn-list').on('click', function (e) {
      console.log('list');
    });

    $('.btn-wall').on('click', function (e) {
      console.log('wall');
    });

    $('.btn-single').on('click', function (e) {
      console.log('single');
    });
  };

  function initialize() {
    initializeActoinHandlers();
  }

  return {
    init: initialize,
  };
}(SettingsController);
