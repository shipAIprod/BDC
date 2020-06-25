var UserToken = (function(storage) {
  'use strict';

  var tokens = JSON.parse(storage.get('playToken') || '{}');
  var accountTokens = JSON.parse(storage.get('audienceQAToken') || '{}');

  function uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  function getTokenByPollId(pollId) {
    if (!tokens[pollId]) {
      tokens[pollId] = uuidv4();
      storage.set('playToken', JSON.stringify(tokens));
    }

    return tokens[pollId];
  }

  function getTokenByAccountName(accountName) {
    if (!accountTokens[accountName]) {
      accountTokens[accountName] = uuidv4();
      storage.set('audienceQAToken', JSON.stringify(accountTokens));
    }

    return accountTokens[accountName];
  }

  return {
    get: getTokenByPollId,
    getTokenByAccountName: getTokenByAccountName
  };
})(BrowserStorage);