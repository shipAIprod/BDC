import PollSettings from '../../models/poll_settings';
import Utils from '../../api/twitter/utils';

const client = Utils.client;

function postTweet(token, secret, status, callback) {
  client.statuses('update', {
      status
    },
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

export default {
  postTweet,
  getTweetContent,
  updateTweetNumber
}
