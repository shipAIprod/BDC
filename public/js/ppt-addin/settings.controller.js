var SettingsController = function () {
  var settings = {};
  var pollId = '';

  function initialize(id) {
    pollId = id;
    $.ajax({
      method: 'GET',
      url: urls.pageSettings,
      headers: { Authorization: 'Bearer ' + token },
      data: { pollId: id },
      success: function (data) {
        settings = data || {};
      },
      error: function (err) {
        console.log(err);
      },
    });
  }

  function getSetting(key) {
    return settings[key] || null;
  }

  function setSetting(key, value) {
    var params = { pollId: pollId };
    params[key] = value;
    $.ajax({
      method: 'POST',
      url: urls.pageSettings,
      headers: { Authorization: 'Bearer ' + token },
      data: params,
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
