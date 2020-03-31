const Redis = require('redis');
const moment = require('moment-timezone');

const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379,
});

function canVoteOnPoll(voteInfo, callback) {
  if (['FB', 'TW'].indexOf(voteInfo.source) !== -1 ||
      !voteInfo.pollInfo ||
      voteInfo.pollInfo.generalLimit === -1) return callback(true);

  const generalLimitPeriod = voteInfo.pollInfo.generalLimitPeriod || 'year';
  const timeZone = voteInfo.userInfo && voteInfo.userInfo.timeZone || 'UTC';
  const remainingVotingPeriod = moment().tz(timeZone).endOf(generalLimitPeriod).diff(moment().tz(timeZone), 'seconds');

  cache.get(voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes', function(err, votes) {
    if (err) {
      console.log('Cache get failed', err);
      return callback(false);
    }
    votes = +votes;
    if (votes >= voteInfo.pollInfo.generalLimit) {
      return callback(false);
    }
    cache.incr(voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes');
    cache.expire(voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes', remainingVotingPeriod);
    cache.sadd(voteInfo.pollInfo.pollId + '|voters', voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes');
    cache.expire(voteInfo.pollInfo.pollId + '|voters', remainingVotingPeriod);
    callback(true);
  });
}

module.exports = {
  canVoteOnPoll
};
