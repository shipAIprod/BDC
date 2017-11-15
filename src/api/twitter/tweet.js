import MediumToken from '../../models/medium_token';
import Controller from '../../controllers/twitter/index';
import Utils from './utils';

const client = Utils.client;
const twitterId = 2;

function getCredentials(req, res, next) {
  const userId = req.user.id;
  MediumToken.findOne({
    where: {
      userId,
      mediumId: twitterId
    }
  })
  .then(mediumToken => {
    req.mediumToken = mediumToken;
    if (mediumToken && mediumToken.token) {
      Utils.verifyCredentials(mediumToken.token, mediumToken.secret, (data) => {
        if (data) {
          next();
        } else {
          return res.status(400).json({
            error: 'Not authorized to post a tweet',
            source: 'TW'
          });
        }
      });
    } else {
      return res.status(400).json({
        error: 'Not authorized to post a tweet',
        source: 'TW'
      });
    }
  });
}

function getTweetContent(req, res, next) {
  const pollId = req.body.pollId;
  const maxCharacterCount = 280;
  if (!pollId) {
    return res.status(400).json({
      error: 'pollId is required parameter',
      source: 'TW'
    });
  }
  Controller.getTweetContent(pollId, (error, data) => {
    if (error) {
      return res.status(400).json({
        error: 'Failed to get Tweet message',
        source: 'TW'
      });
    }
    if (!data.TWText) {
      // this may contain stoppedId from poll activation
      req.returnData = req.returnData || {};
      return res.send(req.returnData);
    }
    let tweetNumber = data.numTweetReposts && ++data.numTweetReposts;
    req.tweetNumber = tweetNumber;
    if (tweetNumber) {

      const extraCharacters = tweetNumber.toString.length + 3;
      if (data.TWText.length === maxCharacterCount) {
        data.TWText = data.TWText.substring(0, maxCharacterCount - extraCharacters);
      }
      req.status = `${data.TWText} [${tweetNumber}]`;
    } else {
      req.status = data.TWText;
    }
    next();
  });
}

function postTweet(req, res, next) {
  const accessToken = req.mediumToken && req.mediumToken.token,
        accessTokenSecret = req.mediumToken && req.mediumToken.secret;

  if (!accessToken || !accessTokenSecret) {
    return res.status(400).json({
      error: 'Not authorized to post a tweet',
      source: 'TW'
    });
  }

  const status = req.status;
  Controller.postTweet(client, accessToken, accessTokenSecret, status, (error, data) => {
    if (error) {
      let errorMessage = JSON.parse(error.data) && JSON.parse(error.data).errors[0].message;
      return res.status(400).json({
        error: errorMessage,
        source: 'TW'
      });
    }
    req.returnData = req.returnData || {};
    req.returnData = Object.assign(req.returnData, data);
    next();
  });
}

function updateTweetNumber(req, res) {
  const tweetNumber = req.tweetNumber || 1;
  const pollId = req.body.pollId;
  Controller.updateTweetNumber(tweetNumber, pollId, (error, data) => {
    if (error) {
      return res.status(400).json({
        error: 'Failed to update Tweet Number',
        source: 'TW'
      });
    }
    res.send(req.returnData);
  });
}

export default function() {
  return [getTweetContent, getCredentials , postTweet, updateTweetNumber]
}
