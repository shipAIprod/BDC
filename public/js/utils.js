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

var BrowserStorage = (function() {
'use strict';

  var type = 'local';
  var stores = {
    local: {
      get: function() {return null;},
      set: function() {},
      remove: function() {},
      saveAsync: function(cb) {cb();}
    }
  };

  function init() {
    if(typeof localStorage === 'undefined') {
      return;
    }

    stores.local.get = localStorage.getItem.bind(localStorage);
    stores.local.set = localStorage.setItem.bind(localStorage);
    stores.local.remove = localStorage.removeItem.bind(localStorage);

    setTest();
  }

  function setTest() {
    try {
      stores['local'].set('test', 'test');
    } catch(e) {
      stores['local'].set = function() {};
      stores['local'].remove = function() {};
      // Might be Safari in private browsing mode
      alert('Your browser does not support storage of settings. If you are using Safari in private mode, please switch to normal mode to resolve this issue.');
    }
  }

  function set(key, data) {
    stores[type].set(key, data);
  }

  function remove(key) {
    stores[type].remove(key);
  }

  function get(key) {
    return stores[type].get(key);
  }

  function save(cb) {
    stores[type].saveAsync(cb);
  }

  function switchStore(store) {
    // It is up to the store to maintain same interface
    stores['ext'] = store;
    type = 'ext';
  }

  init();

  return {
    set: set,
    get: get,
    remove: remove,
    save: save,
    updateStore: switchStore,
  };

})();
