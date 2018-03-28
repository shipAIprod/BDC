var TokenManager = (function(storage, urlData) {
  'use strict';

  function TokenManager(args) {
    if (!(this instanceof TokenManager)) {
      return new TokenManager(args);
    }
    this.sessionToken = storage.getItem('token') || "";
    this.linkToken = '';
    this.pollId = 0;

    if(typeof urlData === 'string' && urlData.length === 64) {
      this.linkToken = urlData;
    } else if(!isNaN(Number(urlData))) {
      this.pollId = urlData;
    }
  }

  TokenManager.prototype.get = function() {
    return this.sessionToken || this.linkToken || null;
  };

  return TokenManager;
}(localStorage, window.location.pathname.substr(window.location.pathname.lastIndexOf('/') + 1)));