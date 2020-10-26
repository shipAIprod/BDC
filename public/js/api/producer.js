'use strict';

const producerApi = (function ($, req) {

  const apiPrefix = function() {
    const host = window.location.host;
    return host.indexOf('localhost') !== -1 ?
    '' : '/s';
  };

  const getOnAirTemplates = function() {
    return new Promise(function(y, n) {
      req.get({
        url: apiPrefix() + '/on-air/t/templates'
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const getSettings = function(templateId) {
    return new Promise(function(y, n) {
      req.get({
        url: apiPrefix() + '/on-air/t/template/' + templateId + '/settings'
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const setSetting = function(templateId, setting) {
    return new Promise(function(y, n) {
      req.patch({
        url: apiPrefix() + '/on-air/t/template/' + templateId + '/setting/' + setting.key,
        data: {
          settingValue: setting.value
        }
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  return {
    getSettings: getSettings,
    setSetting: setSetting,
    getOnAirTemplates: getOnAirTemplates
  };
})(jQuery, SecureRequest);