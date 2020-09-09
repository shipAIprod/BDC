'use strict';

const main = (function($, noty, storage) {
  const isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

  const setApiToken = function () {
    token && storage.set('apiToken', token);
    window.history.replaceState(null, null, window.location.pathname);
  }

  const init = function() {
    setApiToken();
    templateSelector.init();
    templateControls.init();
    isIE11 && noty.new('Producer Mode is not supported in IE11. Please use Chrome or Firefox');
  };

  init();
})(jQuery, UiNotification, BrowserStorage);