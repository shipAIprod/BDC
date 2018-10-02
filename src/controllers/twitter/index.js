import PollSettings from '../../models/poll_settings';
import Utils from '../../api/twitter/utils';
import request from 'request';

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

function tweets(token, secret, cb) {
  client.getTimeline("user_timeline", {
      screen_name: "TExcitem" // TODO: Generalize
    },
    token,
    secret,
    (err, data) => {
      cb(err, data);
    }
  );
}

export default {
  postTweet,
  getTweetContent,
  updateTweetNumber,
  uploadImage,
  tweets,
};
