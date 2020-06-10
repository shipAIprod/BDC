'use strict';

const templateControls = (function($, settingsStore, templateVfx, debounce) {
  var hidden = true;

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
      var scale = settingsStore.get('templateSize') + 0.05;
      if(scale > 1) {
        scale = 1;
      }
      settingsStore.set({
        key: 'templateSize',
        value: scale
      });
      templateVfx.templateSize(scale);
    });

    $('.btn-minus').on('click', function(e) {
      e.preventDefault();
      var scale = settingsStore.get('templateSize') - 0.05;
      if(scale < 0.05) {
        scale = 0.05;
      }
      settingsStore.set({
        key: 'templateSize',
        value: scale
      });
      templateVfx.templateSize(scale);
    });

    $('.btn-fontminus').on('click', function(e) {
      e.preventDefault();
      var key;
      if($(this).closest('.question-font-size').length) {
        key = 'questionFontSize';
      } else {
        key = 'optionFontSize';
      }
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
      var key;
      if($(this).closest('.question-font-size').length) {
        key = 'questionFontSize';
      } else {
        key = 'optionFontSize';
      }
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
      hidden = false;
      const settings = settingsStore.getAll();
      for(const key in settings) {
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