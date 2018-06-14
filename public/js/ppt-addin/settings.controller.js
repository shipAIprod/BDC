var SettingsController = function (urls, request) {
  'use strict';

  var settings = {};
  var pollId = '';

  function initialize(id, cb) {
    pollId = id;
    request.get({
      url: urls.pageSettings,
      data: { id: pollId },
    }, function (err, data) {
      settings = !err && data ? JSON.parse(data) : {};
      cb();
    });
  }

  function getSetting(key) {
    return Object.keys(settings).indexOf(key) !== -1 ? settings[key] : null;
  }

  function setSetting(key, value) {
    settings[key] = value;
    request.post({
      url: urls.pageSettings + '?id=' + pollId,
      data: { settings: JSON.stringify(settings) },
    }, function (err, data) {
      if (err) {
        delete settings[key];
      }
    });
  }

  function uploadFile(data, done) {
    var form = new FormData();
    form.append('filename', data);
    request.upload(urls.upload, form, function() {}, done);
  }

  return {
    init: initialize,
    get: getSetting,
    set: setSetting,
    uploadLogo: uploadFile,
  };
}(urls, SecureRequest);
