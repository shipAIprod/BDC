'use strict';

const settingsStore = (function($, producerApi, debounce) {
  var settings = {
    templateSize: {
      defaultValue: 1,
      value: 1
    },
    chroma: {
      defaultValue: false,
      value: false
    },
    questionFontSize: {
      defaultValue: null,
      value: null
    },
    optionFontSize: {
      defaultValue: null,
      value: null
    }
  };
  var userTemplateId;
  var firstInit = true;

  const _saveSetting = function(key) {
    return function(value) {
      return producerApi
      .setSetting(userTemplateId, {
        key: key,
        value: value
      }, token);
    };
  };

  const updateDefaults = function(defaults) {
    for (const key in settings) {
      settings[key].defaultValue = defaults[key];
    }
  };

  const set = function(setting) {
    if(typeof setting.value === 'undefined') return;
    settings[setting.key].oldValue = settings[setting.key].value;
    settings[setting.key].value = setting.value;
    settings[setting.key].req(setting.value);
  };

  const get = function(key) {
    return settings[key].value;
  };

  const getAll = function() {
    const data = {};
    var key;
    for(key in settings) {
      data[key] = settings[key].value;
    }
    return data;
  };

  const init = function(id) {
    var value;
    var key;
    userTemplateId = id;
    for(key in settings) {
      if(firstInit) {
        settings[key].req = debounce(_saveSetting(key), 450);
      }
      settings[key].value = settings[key].defaultValue;
    }
    firstInit = false;
    return producerApi
    .getSettings(id, token)
    .then(function(data) {
      data.properties.forEach(function(property) {
        try {
          value = JSON.parse(property.value);
        } catch(e) {
          value = property.value;
        }
        delete settings[property.key].oldValue;
        settings[property.key].value = value;
      });
    })
    .catch(function(err) {
      // TODO: Noty?
    });
  };

  return {
    init: init,
    get: get,
    getAll: getAll,
    set: set,
    updateDefaults: updateDefaults
  };
})(jQuery, producerApi, debounce);