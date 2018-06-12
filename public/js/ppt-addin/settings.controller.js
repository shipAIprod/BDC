var SettingsController = function () {
  var settings = {};
  var pollId = '';
  var token = null;

  function initialize(id, cb) {
    pollId = id;
    token = localStorage.getItem('token');
    $.ajax({
      method: 'GET',
      url: urls.pageSettings,
      headers: { Authorization: 'Bearer ' + token },
      data: { id: pollId },
      success: function (data) {
        settings = data ? JSON.parse(data) : {};
        cb();
      },
      error: function (err) {
        settings = {};
        cb();
      },
    });
  }

  function getSetting(key) {
    return Object.keys(settings).indexOf(key) !== -1 ? settings[key] : null;
  }

  function setSetting(key, value) {
    settings[key] = value;
    $.ajax({
      method: 'POST',
      url: urls.pageSettings + '?id=' + pollId,
      headers: { Authorization: 'Bearer ' + token },
      data: { settings: JSON.stringify(settings) },
      success: function (data) {
        console.log(data);
      },
      error: function (err) {
        console.log(err);
      },
    });
  }

  return {
    init: initialize,
    get: getSetting,
    set: setSetting,
  };
}();
