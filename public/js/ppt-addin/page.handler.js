var PageHandler = function (SettingsController, Config, AddinUI, GeneralConfig, PollConfig, QAConfig, WCConfig) {

  var currentPage = '#polls';
  var previousPage = '#polls';

  function showPage(selector) {
    $('.template-page').addClass('hide');
    $(selector).removeClass('hide');
  }

  function initializeActionHandlers() {
    $('#config-btn').on('click', function(e) {
      e.preventDefault();
      previousPage = currentPage;
      currentPage = '#general-config';
      showPage(currentPage);
      getSettings();
    });

    $('.btn-back').on('click', function(e) {
      e.preventDefault();
      currentPage = previousPage;
      showPage(currentPage);
    });
  }

  function getSettings() {
    SettingsController.init({
      idType: 'user'
    }, function () {
      PollConfig.init(true);
    });
  }

  function initialize() {
    SettingsController.init({
      idType: 'user'
    }, function () {
      Config.init();
      AddinUI.init();
      PollConfig.init(true);
      QAConfig.init(true);
      WCConfig.init(true);
      GeneralConfig.init();
    });
    showPage(currentPage);
    initializeActionHandlers();
  }

  return {
    init: initialize,
    show: showPage,
  };
}(SettingsController, Config, AddinUI, GeneralConfig, PollConfig, QAConfig, WCConfig);
