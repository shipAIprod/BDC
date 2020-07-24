'use strict';

const main = (function($, noty) {
  const isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

  const init = function() {
    templateSelector.init();
    templateControls.init();
    isIE11 && noty.new('Producer Mode is not supported in IE11. Please use Chrome or Firefox');
  };

  init();
})(jQuery, UiNotification);