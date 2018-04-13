var PageSettingsStore = (function(links, request, PollS) {
  'use strict';
  var properties = {};

  function initialize(cb) {
    request.get({
      url: links.pageSettings + '?id=' + PollS.id()
    }, function(err, data) {
      if(err || !data) return cb(err || null);
      properties = JSON.parse(data);
      cb(null);
    });
  }

  function getProperty(property) {
    return (typeof properties[property] !== 'undefined') ? properties[property] : null;
  }

  function updateProperty(property, value) {
    properties[property] = value;
    _save();
  }

  function _save() {
    request.post({
      url: links.pageSettings + '?id=' + PollS.id(),
      data: {
        settings: JSON.stringify(properties)
      }
    }, function(err, data) {
      // ...
    });
  }

  return {
    init: initialize,
    get: getProperty,
    set: updateProperty
  }

})(presentationPageURLs, SecureRequest, PollStore);