'use strict';

const templateControls = (function($, settingsStore, templateVfx, debounce) {
  var hidden = true;
  const templateSizeStep = 0.05;
  const maxTemplateSize = 1;
  const minTemplateSize = 0.05;
  const fontSizeStep = 0.5;
  const minFontSize = 1;
  const maxFontSize = 10;

  const _hideSettingsBar = function() {
    $('body').addClass('ctrlshidden');
  };

  const hideSettingsBar = debounce(_hideSettingsBar, 2500);

  const setupListeners = function() {
    $('.side-toggle').on('click', function(e) {
      e.preventDefault();
      $('body').toggleClass('side-closed');
    });

    $('.settings-toggle').on('click', function(e) {
      e.preventDefault();
      $('body').toggleClass('settings-open');
    });

    $('.btn-closesettings').on('click', function(e) {
      e.preventDefault();
      $('body').removeClass('settings-open');
    });

    $('.producer-control').on('click', function(e) {
      hideSettingsBar();
    });

    $('.sw-chroma').on('change', function(e) {
      e.preventDefault();
      settingsStore.set({
        key: 'chroma',
        value: !settingsStore.get('chroma')
      });
      templateVfx.chroma(settingsStore.get('chroma'));
    });

    $('.btn-plus').on('click', function(e) {
      e.preventDefault();
      var scale = settingsStore.get('templateSize') + templateSizeStep;
      if(scale > maxTemplateSize) {
        scale = maxTemplateSize;
      }
      settingsStore.set({
        key: 'templateSize',
        value: scale
      });
      templateVfx.templateSize(scale);
    });

    $('.btn-minus').on('click', function(e) {
      e.preventDefault();
      var scale = settingsStore.get('templateSize') - templateSizeStep;
      if(scale < minTemplateSize) {
        scale = minTemplateSize;
      }
      settingsStore.set({
        key: 'templateSize',
        value: scale
      });
      templateVfx.templateSize(scale);
    });

    $('.btn-fontminus').on('click', function(e) {
      e.preventDefault();
      const key = $(this).closest('.question-font-size').length ? 'questionFontSize' : 'optionFontSize';
      var fontSize = settingsStore.get(key) - 0.5;
      if(fontSize < 1) {
        fontSize = 1;
      }
      settingsStore.set({
        key: key,
        value: fontSize
      });
      templateVfx[key](fontSize);
    });

    $('.btn-fontplus').on('click', function(e) {
      e.preventDefault();
      const key = $(this).closest('.question-font-size').length ? 'questionFontSize' : 'optionFontSize';
      var fontSize = settingsStore.get(key) + 0.5;
      if(fontSize > 10) {
        fontSize = 10;
      }
      settingsStore.set({
        key: key,
        value: fontSize
      });
      templateVfx[key](fontSize);
    });

    window.onmousemove = function() {
      !hidden && $('body').removeClass('ctrlshidden');
      hideSettingsBar();
    };

    $('body').on('iframeReady', function() {
      var key;
      hidden = false;
      const settings = settingsStore.getAll();
      for(key in settings) {
        templateVfx[key](settings[key]);
      }
    });
  };

  const init = function() {
    setupListeners();
  };

  return {
    init: init
  };
})(jQuery, settingsStore, templateVfx, debounce);