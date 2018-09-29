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

  var haveSessionStorage = true;
  var haveLocalStorage = true;
  var canSaveToLocalStore = true;
  var canSaveToSessionStore = true;

  function init() {
    if(typeof localStorage === 'undefined') {
      haveLocalStorage = false;
    }
    if(typeof sessionStorage === 'undefined') {
      haveSessionStorage = false;
    }

    saveTest();
  }

  function saveTest() {
    if(haveLocalStorage) {
      try {
        localStorage.setItem('test', 'test');
      } catch(e) {
        canSaveToLocalStore = false;
        // Might be Safari in private browsing mode
        alert('Your browser does not support storage of settings. If you are using Safari in private mode, please switch to normal mode to resolve this issue.');
      }
    }

    if(haveSessionStorage) {
      try {
        sessionStorage.setItem('test', 'test');
      } catch(e) {
        canSaveToSessionStore = false;
      }
    }
  }

  function set(key, data, sessionOnly) {
    sessionOnly = sessionOnly || false;
    if(sessionOnly && haveSessionStorage &&
       canSaveToSessionStore) {
      sessionStorage.setItem(key, data);
    } else if(haveLocalStorage &&
       canSaveToLocalStore) {
      localStorage.setItem(key, data);
    }
  }

  function remove(key, sessionOnly) {
    sessionOnly = sessionOnly || false;
    if(sessionOnly && haveSessionStorage &&
       canSaveToSessionStore) {
      sessionStorage.removeItem(key);
    } else if(haveLocalStorage &&
       canSaveToLocalStore) {
      localStorage.removeItem(key);
    }
  }

  function get(key, sessionOnly) {
    sessionOnly = sessionOnly || false;
    var data = null;
    if(sessionOnly && haveSessionStorage) {
      data = sessionStorage.getItem(key);
    } else if(haveLocalStorage) {
      data = localStorage.getItem(key);
    }
    return data;
  }

  init();

  return {
    set: set,
    get: get,
    remove: remove
  };

})();
