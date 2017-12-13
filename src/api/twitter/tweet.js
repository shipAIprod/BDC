import MediumToken from '../../models/medium_token';
import Controller from '../../controllers/twitter/index';
import Utils from './utils';

const twitterId = 2;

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
      req.tweetText = `${data.TWText} [${tweetNumber}]`;
    } else {
      req.tweetText = data.TWText;
    }
    req.tweetImage = data.TWImage;
    next();
  });
}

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

function checkTokens(req, res, next) {
  const accessToken = req.mediumToken && req.mediumToken.token,
    accessTokenSecret = req.mediumToken && req.mediumToken.secret;

  if (!accessToken || !accessTokenSecret) {
    return res.status(400).json({
      error: 'Not authorized to post a tweet',
      source: 'TW'
    });
  }
  req.accessToken = accessToken;
  req.accessTokenSecret = accessTokenSecret;
  next();
}

function uploadMedia(req, res, next) {
  if (!req.tweetImage) {
    return next();
  }
  let image = process.env.UPLOADS_BASE_PATH + req.tweetImage;
  Controller.uploadImage(image, req.accessToken, req.accessTokenSecret, (error, data) => {
    if (error && error.data) {
      let errorData = JSON.parse(error.data);
      let errorMessage = errorData && errorData.errors[0].message;
      return res.status(400).json({
        error: errorMessage,
        source: 'TW'
      });
    }
    if (data.media_id_string) {
      req.mediaId = data.media_id_string;
    }
    next();
  });
}

function postTweet(req, res, next) {
  Controller.postTweet(req.accessToken, req.accessTokenSecret, req.tweetText, req.mediaId, (error, data) => {
    if (error && error.data) {
      let errorData = JSON.parse(error.data);
      let errorMessage = errorData && errorData.errors[0].message;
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
  return [getTweetContent, getCredentials, checkTokens, uploadMedia, postTweet, updateTweetNumber]
}
