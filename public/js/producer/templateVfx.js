'use strict';

// This is 'var' so we can attach to Window, and so iframes can call us
var templateVfx = (function($) {
  const $iframe = $('.prod-canvas');
  const $zoomText = $('.zoom-perc');

  const chroma = function(isOn) {
    $('body')[isOn ? 'addClass' : 'removeClass']('show-chroma');
  };

  const templateSize = function(scale) {
    $iframe.css('transform', 'scale(' + scale  + ')');
    $zoomText.text(Math.round(scale * 100));
  };

  const questionFontSize = function() {
    //
  };

  const optionFontSize = function() {
    //
  };

  const iframeReady = function() {
    $('body').trigger('iframeReady');
  };

  const init = function(data) {
    $iframe.attr('src', '/on-air/dynamic' + '?aN=' + data.accountName + '&id=' + data.id);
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