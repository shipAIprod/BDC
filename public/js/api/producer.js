'use strict';

const producerApi = (function ($, req) {

  const apiPrefix = function() {
    const host = window.location.host;
    return host.indexOf('localhost') !== -1 ?
    '' : '/s';
  };

  const getOnAirTemplates = function(token) {
    var url = token ?
      apiPrefix() + '/on-air/t/' + token + '/templates' :
      apiPrefix() + '/on-air/templates';
    return new Promise(function(y, n) {
      req.get({
        url: url
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const getSettings = function(templateId, token) {
    var url = token ?
      apiPrefix() + '/on-air/t/' + token + '/template/' + templateId + '/settings' :
      apiPrefix() + '/on-air/template/' + templateId + '/settings';
    return new Promise(function(y, n) {
      req.get({
        url: url
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const setSetting = function(templateId, setting, token) {
    var url = token ?
      apiPrefix() + '/on-air/t/' + token + '/template/' + templateId + '/setting/' + setting.key :
      apiPrefix() + '/on-air/template/' + templateId + '/setting/' + setting.key;
    return new Promise(function(y, n) {
      req.patch({
        url: url,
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