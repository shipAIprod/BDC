'use strict';

// This is 'var' so we can attach to Window, and so iframes can call us
var templateVfx = (function($) {
  const $parent = $('.prod-iframe');
  const $iframe = $('.prod-canvas');
  const $zoomText = $('.zoom-perc');
  const isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

  const apiPrefix = function() {
    const host = window.location.host;
    return host.indexOf('localhost') !== -1 ?
    '' : '/s';
  };

  const chroma = function(isOn) {
    $('body')[isOn ? 'addClass' : 'removeClass']('show-chroma');
    $('#sw-chroma').prop('checked', isOn);
  };

  const templateSize = function(scale) {
    $iframe.css('transform', 'scale(' + scale  + ')');
    $zoomText.text(Math.round(scale * 100));
  };

  const questionFontSize = function(fontSize) {
    $iframe.contents().find('.heading, .question-text, .header-question h1, h1.heading-larger').css({
      'font-size': fontSize + 'em'
    });
  };

  const optionFontSize = function(fontSize) {
    $iframe.contents().find('.bar-answer .bar-animated-text, .option-text').css({
      'font-size': fontSize + 'em'
    });
  };

  const iframeReady = function() {
    $parent.removeClass('loading');
    $('body').trigger('iframeReady');
  };

  const init = function(data) {
    $parent.addClass('loading');
    var url = apiPrefix() + '/on-air/dynamic' + '?aN=' + data.accountName + '&id=' + data.id;
    if (data.token) {
      url += '&token=' + data.token;
    }
    $iframe.attr('src', url);
    isIE11 && setTimeout(iframeReady, 5000);
  };

  return {
    init: init,
    chroma: chroma,
    templateSize: templateSize,
    questionFontSize: questionFontSize,
    optionFontSize: optionFontSize,
    iframeReady: iframeReady
  };
})(jQuery);