import PollSettings from '../../models/poll_settings';
import Utils from '../../api/twitter/utils';
import request from 'request';
import Redis from 'redis';
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

const client = Utils.client;

function postTweet(token, secret, status, mediaId, callback) {
  const data = {
    status
  };
  if (mediaId) {
    data.media_ids = mediaId;
  }
  client.statuses('update', data,
    token,
    secret,
    function(error, data, response) {
      if (error) {
        callback(error);
      } else {
        callback(null, data);
      }
    }
  );
}

function updateTweetNumber(tweetNumber, pollId, callback) {
  PollSettings.update({
    numTweetReposts: tweetNumber
  }, {
    where: {
      pollId
    }
  }).then((data) => {
    callback(null, data);
  }).catch((err)=> {
    callback(err);
  });
}

function getTweetContent(pollId, callback) {
  PollSettings.findOne({
    where: {
      pollId
    }
  }).then((data) => {
    callback(null, data);
  }).catch((err)=> {
    callback(err);
  });
}

function uploadImage(image, token, secret, callback) {
  request.defaults({ encoding: null }).get(image, function (err, res, image) {
    if (err) {
      return callback(err);
    }
    const params = {
      media: image
    };
    client.uploadMedia(params, token, secret, (error, data, response) => {
      callback(error, data);
    });
  });
}

function getTweetsFromTwitter({token, secret, TwitterUserId}, cb) {
  client.getTimeline('user_timeline', {
      user_id: TwitterUserId,
      count: 100,
      exclude_replies: true,
      include_rts: false
    },
    token,
    secret,
    cb
  );
}

function saveTweetsToCache(TwitterUserId, data) {
  cache.setex(`TweetsFor${TwitterUserId}`, 60, JSON.stringify(data));
}

function getTweetsFromCache(TwitterUserId, cb) {
  cache.get(`TweetsFor${TwitterUserId}`, (err, data) => {
    if(err || !data) {
      err && console.error('Failed to get tweets from cache:', err);
      cb(null);
    } else {
      cb(JSON.parse(data));
    }
  });
}

function tweets({token, secret, TwitterUserId}, cb) {
  getTweetsFromCache(TwitterUserId, (data) => {
    if(!data) {
      getTweetsFromTwitter({token, secret, TwitterUserId}, (err, data) => {
        cb(err, data);
        err && console.error('Failed to get tweets from Twitter:', err);
        !err && data && saveTweetsToCache(TwitterUserId, data);
      });
    } else {
      cb(null, data);
    }
  });
}

export default {
  postTweet,
  getTweetContent,
  updateTweetNumber,
  uploadImage,
  tweets,
};
