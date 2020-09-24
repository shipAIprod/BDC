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
  }

  const processUrlParams = function() {
    const urlSettings = parseQuery(window.location.href);
    urlSettings.questionSize && templateVfx.questionFontSize(+urlSettings.questionSize);
    urlSettings.optionSize && templateVfx.optionFontSize(+urlSettings.optionSize);
    urlSettings.chroma === 'true' && templateVfx.chroma(urlSettings.chroma === 'true');
    urlSettings.templateSize && templateVfx.templateSize(+urlSettings.templateSize / 100);
    urlSettings.nav === 'false' && $('body').addClass('hide-nav');
    urlSettings.templateId && templateControls.selectTemplate(+urlSettings.templateId);

    storage.set('apiToken', token || '');
    // window.history.replaceState(null, null, window.location.pathname);
  }

  const init = function() {
    processUrlParams();
    templateSelector.init();
    templateControls.init();
    isIE11 && noty.new('Producer Mode is not supported in IE11. Please use Chrome or Firefox');
  };

  init();
})(jQuery, UiNotification, BrowserStorage);