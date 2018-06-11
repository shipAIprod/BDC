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
        console.log(err);
        cb();
      },
    });
  }

  function getSetting(key) {
    return Object.keys(settings).indexOf(key) !== -1 ? settings[key] : null;
  }

  function setSetting(key, value) {
    var parameter = {};
    parameter[key] = value;
    settings = Object.assign({}, settings, parameter);
    $.ajax({
      method: 'POST',
      url: urls.pageSettings + '?id=' + pollId,
      headers: { Authorization: 'Bearer ' + token },
      data: JSON.stringify({ settings: settings }),
      contentType: 'application/json; charset=utf-8',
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
