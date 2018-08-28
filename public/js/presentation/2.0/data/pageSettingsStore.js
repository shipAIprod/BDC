var PageSettingsStore = (function(debounce, links, request, PollS) {
  'use strict';
  var properties = {};
  var save = debounce(_save, 300);

  function initialize(cb) {
    properties = {};
    request.get({
      url: links.pageSettings + '?id=' + PollS.id(),
      contentType: 'application/json',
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
    save();
  }

  function _save() {
    request.post({
      url: links.pageSettings + '?id=' + PollS.id(),
      data: JSON.stringify({ settings: properties }),
      contentType: 'application/json',
    }, function(err, data) {
      // ...
    });
  }

  return {
    init: initialize,
    get: getProperty,
    set: updateProperty
  };

})(debounce, templateLinks, SecureRequest, PollStore);