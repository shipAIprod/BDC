'use strict';

const main = (function($, noty, storage) {
  const isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

  const setUserToken = function () {
    token && storage.set('userToken', token);
    window.history.replaceState(null, null, window.location.pathname);
  }

  const init = function() {
    setUserToken();
    templateSelector.init();
    templateControls.init();
    isIE11 && noty.new('Producer Mode is not supported in IE11. Please use Chrome or Firefox');
  };

  init();
})(jQuery, UiNotification, BrowserStorage);