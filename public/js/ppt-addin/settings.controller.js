var SettingsController = function(urls, request) {
  'use strict';

  var settings = {};
  var settingsId = '';
  var settingsFor = 'poll';
  var logo = '';

  function initialize(options, cb) {
    settingsId = options.id;
    settingsFor = options.idType;
    logo = localStorage.getItem('logo');

    request.get({
      url: urls.pageSettings,
      data: {
        id: settingsId,
        idType: settingsFor
      },
      contentType: 'application/json',
    }, function(err, data) {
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
      url: urls.pageSettings + '?id=' + settingsId + '&idType=' + settingsFor,
      data: JSON.stringify({
        settings: settings
      }),
      contentType: 'application/json',
    }, function(err, data) {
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
      function(progress) {
        progressCb(progress);
      },
      function(err, response) {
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
