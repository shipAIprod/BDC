'use strict';

const templateSelector = (function($, producerApi, settingsStore, templateVfx) {
  const $container = $('.prod-assets');
  var templates = [];
  var accountName;

  const getTemplateUi = function(template) {
    const $template = $('.templates .prod-asset').clone();
    $template.attr('data-id', template.id);
    $template.find('img').attr('src', template.image);
    $template.find('p').text(template.name);
    return $template;
  };

  const populateTemplates = function(templateSettings) {
    return producerApi
    .getOnAirTemplates(token)
    .then(function(data) {
      $container.find('.prod-asset').remove();
      templates = [];
      accountName = data.accountName;
      data.templates.forEach(function(template) {
        templates.push(template);
        $container.append(getTemplateUi(template));
      });
    })
    .catch(function(err) {
      //
    });
  };

  const getTemplateById = function(id) {
    var result = templates[ [].find ? 'find' : 'filter' ](function(item) { return item.id === id; });
    if(result.length) {
      result = result[0];
    }
    return result;
  };

  const selectTemplate = function(id) {
    const template = getTemplateById(id);
    $('.prod-asset').removeClass('active');
    $('.prod-asset[data-id=' + id + ']').addClass('active');
    settingsStore
    .init(id)
    .then(function() {
      return templateVfx.init({
        accountName: accountName,
        id: template.templateId,
        token: token
      });
    })
    .catch(function() {
      // TODO: Noty?
    });
  };

  const setupListeners = function() {
    $container.on('click', '.prod-asset', function(e) {
      e.preventDefault();
      selectTemplate(+$(this).attr('data-id'));
    });
  };

  const init = function(templateSettings) {
    populateTemplates(templateSettings).then(function() {
      templateSettings.templateId && selectTemplate(+templateSettings.templateId);
      $('body').on('iframeReady', function() {
        setTimeout(function() {
          templateSettings.questionFontSize && templateVfx.questionFontSize(+templateSettings.questionFontSize);
          templateSettings.optionFontSize && templateVfx.optionFontSize(+templateSettings.optionFontSize);
          templateSettings.chroma === 'true' && templateVfx.chroma(templateSettings.chroma === 'true');
          templateSettings.zoom && templateVfx.templateSize(+templateSettings.zoom / 100);
        }, 2000);
      });
    });
    setupListeners();
  };

  return {
    init: init
  };
})(jQuery, producerApi, settingsStore, templateVfx);