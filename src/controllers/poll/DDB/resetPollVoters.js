const Redis = require('redis');
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

/**
 * Reset votes of voters from Redis
 * @param pollId
 * @param callback
 */
export default (pollId, callback) => {
  cache.smembers(pollId + '|voters', function(err, replies) {
    if(err) {
      return callback(err);
    }
    replies.push(pollId + '|voters');
    cache.del(replies, function(err) {
      if(err) {
        return callback(err);
      }
      callback(null);
    });
  });
};
