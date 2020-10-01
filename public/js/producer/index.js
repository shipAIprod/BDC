'use strict';

const main = (function($, noty, storage) {
  const isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

  const setApiToken = function () {
    storage.set('apiToken', token || null);
    window.history.replaceState(null, null, window.location.pathname);
  }

  const init = function() {
    uiActions.showHideHeader();
    uiActions.setLinkColors();
    getFeatures();
    audienceQaEnabled ? getLists() : uiActions.showStayTuned();
    setupInfiniteScroll();
    setUnread();
  };

  init();
})(jQuery, UiNotification, BrowserStorage);