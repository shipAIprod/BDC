function debounce(func, wait, immediate) {
  var timeout;
  return function() {
    var context = this,
      args = arguments;
    const later = function() {
      timeout = null;
      if (!immediate) {
        func.apply(context, args);
      }
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(context, args);
  };
}

function throttle(func, limit) {
  var inThrottle;
  var lastFunc;
  var lastRan;
  return function() {
    const context = this;
    const args = arguments;
    if (!inThrottle) {
      func.apply(context, args);
      lastRan = Date.now();
      inThrottle = true;
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(function() {
        if ((Date.now() - lastRan) >= limit) {
          func.apply(context, args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  };
}

function getParameterByName(name, url) {
  if (!url) url = window.location.href;
  name = name.replace(/[\[\]]/g, "\\$&");
  var regex = new RegExp("[?&#]" + name + "(=([^&#]*)|&|#|$)"),
      results = regex.exec(url);
  if (!results) return null;
  if (!results[2]) return '';
  return decodeURIComponent(results[2].replace(/\+/g, " "));
}

function constructAnswerDate(receivedTimeStamp) {
  var timestamp = new Date(),
    diff = timestamp - receivedTimeStamp,
    days = Math.floor(diff / 86400000),
    hours = Math.floor((diff % 86400000) / 3600000),
    mins = Math.round(((diff % 86400000) % 3600000) / 60000),
    daysStr = days ? days + ' days ' : '',
    hourStr = hours ? hours + ' hours ' : '';
  return  daysStr + hourStr + mins + ' mins ago';
}

function googleSlidesReady() {
  return window.location.ancestorOrigins && window.location.ancestorOrigins[0] === 'https://docs.google.com';
}

var BrowserStorage = (function() {
'use strict';

  var instanceStore = {
    get: function() {return null;},
    set: function() {},
    remove: function() {},
    clear: function() {},
  };
  var store = {
    get: function() {return null;},
    set: function() {},
    remove: function() {},
    clear: function() {}
  };
  var instanceMode = 'edit';
  var platform = '';

  function init() {
    if (typeof localStorage === 'undefined') {
      return;
    }

    store.get = localStorage.getItem.bind(localStorage);
    store.set = localStorage.setItem.bind(localStorage);
    store.remove = localStorage.removeItem.bind(localStorage);
    store.clear = localStorage.clear.bind(localStorage);
    if (typeof sessionStorage !== 'undefined') {
      instanceStore.get = sessionStorage.getItem.bind(sessionStorage);
      instanceStore.set = sessionStorage.setItem.bind(sessionStorage);
      instanceStore.remove = sessionStorage.removeItem.bind(sessionStorage);
      instanceStore.clear = sessionStorage.clear.bind(sessionStorage);
    }

    setTest();
  }

  function setTest() {
    try {
      store.set('test', new Date);
    } catch(e) {
      store.set = function() {};
      store.remove = function() {};
      store.clear = function() {};
      instanceStore.set = function() {};
      instanceStore.remove = function() {};
      instanceStore.clear = function() {};
      // Might be Safari in private browsing mode
      alert('Your browser does not support storage of settings. If you are using Safari in private mode, please switch to normal mode to resolve this issue.');
    }
  }

  function set(key, data, instanceOnly) {
    instanceOnly = instanceOnly || false;
    !instanceOnly && store.set(key, data);
    setForInstance(key, data);
  }

  function remove(key) {
    store.remove(key);
    removeForInstance(key);
  }

  function clear() {
    store.clear();
    clearFromInstance();
  }

  function get(key, instanceOnly) {
    instanceOnly = instanceOnly || false;

    if (instanceOnly) {
      return getFromInstanceStore(key);
    }
    var data = store.get(key);
    if (data === null) {
      data = getFromInstanceStore(key);
    }
    data && set(key, data);
    return data;
  }

  function getFromInstanceStore(key) {
    return instanceStore.get(key);
  }

  function blockInstanceEdit() {
    return instanceMode === 'read' && platform === 'OfficeOnline';
  }

  function setForInstance(key, value) {
    !blockInstanceEdit() && instanceStore.set(key, value);
  }

  function removeForInstance(key) {
    !blockInstanceEdit() && instanceStore.remove(key);
  }

  function clearFromInstance() {
    !blockInstanceEdit() && instanceStore.clear && instanceStore.clear();
  }

  function save(cb) {
    !blockInstanceEdit() && instanceStore.saveAsync ? instanceStore.saveAsync(cb) : cb();
  }

  function setInstanceStore(newInstanceStore) {
    instanceStore = newInstanceStore;
  }

  function setInstanceMode(newMode) {
    instanceMode = newMode;
  }

  function setPlatform(newPlatform) {
    platform = newPlatform;
  }

  const listeners = {
    pollSettings: []
  };
  const listenerData = {};

  function publish(event, data) {
    if (!listeners[event]) return;
    data = data || '';
    for (var i = 0; i < listeners[event].length; ++i) {
      listeners[event][i](data);
      listenerData[event] = data;
    }
  }

  function subscribe(event, cb) {
    var eventNameFound = false;
    for (var eventName in listeners) {
      if (event === eventName) {
        eventNameFound = true;
        break;
      }
    }
    if (!eventNameFound || typeof cb !== 'function') return;
    listeners[event].push(cb);
    if (listenerData[event]) {
      cb(listenerData[event]);
    }
  }

  init();

  return {
    set: set,
    get: get,
    remove: remove,
    save: save,
    clear: clear,
    setInstanceMode: setInstanceMode,
    setPlatform: setPlatform,
    newInstanceStore: setInstanceStore,
    publish: publish,
    subscribe: subscribe
  };

})();
