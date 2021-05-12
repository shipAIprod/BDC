var SettingsController = function(urls, request, storage) {
  'use strict';

  var settings = {};
  var settingsId = '';
  var settingsFor = 'poll';
  var logo = '';
  var saveSettings = debounce(_saveSettings, 400);

  function initialize(options, cb) {
    if(options.id) {
      settingsId = options.id;
      settingsFor = 'poll';
    } else {
      settingsId = 0;
      settingsFor = 'user';
    }

    getLogo();

    request.get({
      url: urls.pageSettings,
      data: {
        id: settingsId,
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
    logo = storage.get('logo');
    return logo;
  }

  function setSetting(key, value) {
    settings[key] = value;
    saveSettings();
  }

  function _saveSettings() {
    request.post({
      url: urls.pageSettings + '?id=' + settingsId,
      data: JSON.stringify({
        settings: settings
      }),
      contentType: 'application/json',
    }, function(err, data) {
      //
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
        // TODO: Check err
        logo = urls.assetsLink + response.uploadedFile;

        request.put({
          url: urls.assignAsset + 'logo',
          data: { assetPath: logo },
        }, function(err, data) {
          // TODO: Check err
          storage.set('logo', logo);
          storage.save(function(result) {
            done(err || null);
          });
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
}(urls, SecureRequest, BrowserStorage);
