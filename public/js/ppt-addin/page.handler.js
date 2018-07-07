var PageHandler = function (SettingsController, Config, AddinUI, GeneralConfig, PollConfig, QaConfig) {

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
      var currentPollId = localStorage.getItem('userId');
      SettingsController.init(currentPollId, function () {
        Config.init();
        AddinUI.init();
        PollConfig.init(true);
        QaConfig.init(true);
        GeneralConfig.init();
        showPage(currentPage);
      });
    });

    $('.btn-back').on('click', function(e) {
      e.preventDefault();
      currentPage = previousPage;
      showPage(currentPage);
    });
  }

  function initialize() {
    showPage(currentPage);
    initializeActionHandlers();
  }

  return {
    init: initialize,
    show: showPage,
  };
}(SettingsController, Config, AddinUI, GeneralConfig, PollConfig, QaConfig);
