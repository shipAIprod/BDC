'use strict';

const main = (function($, noty, storage) {
  const isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

  const parseQuery = function (url) {
    var queryString = url.split('?')[1] || '';
    var query = {};
    var pairs = (queryString[0] === '?' ? queryString.substr(1) : queryString).split('&');
    for (var i = 0; i < pairs.length; i++) {
        var pair = pairs[i].split('=');
        query[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1] || '');
    }
    return query;
  };

  const setApiToken = function() {
    storage.set('apiToken', token || '');
  };

  const getUrlParams = function(url) {
    return parseQuery(url);
  };

  const init = function() {
    setApiToken();
    const urlSettings = getUrlParams(window.location.href);
    urlSettings.nav === 'false' && $('body').addClass('hide-nav');
    templateSelector.init(urlSettings);
    templateControls.init();
    isIE11 && noty.new('Producer Mode is not supported in IE11. Please use Chrome or Firefox');
  };

  init();
})(jQuery, UiNotification, BrowserStorage);