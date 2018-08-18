var SettingsController = function (urls, request) {
  'use strict';

  var settings = {};
  var pollId = '';
  var logo = '';

  function initialize(id, cb) {
    pollId = id;
    logo = localStorage.getItem('logo');
    $('#logo').attr('src', logo);
    request.get({
      url: urls.pageSettings,
      data: { id: pollId },
      contentType: 'application/json',
    }, function (err, data) {
      settings = !err && data ? JSON.parse(data) : {};
      cb();
    });
  }

  function getSetting(key) {
    return Object.keys(settings).indexOf(key) !== -1 ? settings[key] : null;
  }

  function getLogo() {
    return logo;
  }

  function setSetting(key, value) {
    settings[key] = value;
    request.post({
      url: urls.pageSettings + '?id=' + pollId,
      data: JSON.stringify({ settings: settings }),
      contentType: 'application/json',
    }, function (err, data) {
      if (err) {
        delete settings[key];
      }
    });
  }

  function uploadFile(data, progressCb, done) {
    var form = new FormData();
    form.append('filename', data);
    request.upload(
      urls.upload,
      form,
      function (progress) {
        progressCb(progress);
      },
      function (err, response) {
        logo = urls.assetsLink + response.uploadedFile;
        localStorage.setItem('logo', logo);
        request.put({
          url: urls.userLogo,
          data: { logo: logo },
        }, function(err, data) {
          done(err || null);
        });
      });
  }

  return {
    init: initialize,
    get: getSetting,
    set: setSetting,
    uploadLogo: uploadFile,
    logo: getLogo,
  };
}(urls, SecureRequest);
