var PollSettings = (function(settingsURL) {
  'use strict';

  function get(cb) {
    cb = cb || function() {};
    if (!settingsURL) return cb(true);
    var token = SessionToken.get();
    var headers = {};
    if (token) {
      headers = {
        'Authorization': 'Bearer ' + token
      };
    }
    $.ajax({
      url: settingsURL,
      type: 'GET',
      headers: headers
    })
    .done(function(data) {
      cb(null, data);
    })
    .fail(function(err) {
      cb(err);
    });
  }

  return {
    get: get
  }
})(getPollSettingsByIdLink);
