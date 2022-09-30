 /* eslint-disable */
export default class UserToken {
  constructor() {
    this.tokens = JSON.parse(localStorage.getItem('playToken') || '{}');
    this.accountTokens = JSON.parse(localStorage.getItem('audienceQAToken') || '{}');
  }

  uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  getByPollId(pollId) {
    if (!this.tokens[pollId]) {
      this.tokens[pollId] = this.uuidv4();
      localStorage.setItem('playToken', JSON.stringify(this.tokens));
    }

    return this.tokens[pollId];
  }
  getByPollIdIfExists(pollId) {
    console.log('this.tokens', this.tokens, pollId)
    return this.tokens[pollId];
  }

  getByAccountName(accountName) {
    if (!this.accountTokens[accountName]) {
      this.accountTokens[accountName] = this.uuidv4();
      localStorage.setItem('audienceQAToken', JSON.stringify(this.accountTokens));
    }

    return this.accountTokens[accountName];
  }
}
