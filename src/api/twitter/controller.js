import MediumToken from '../../models/medium_token';
import Controller from '../../controllers/twitter/index';
import Utils from './utils';

const twitterId = 2;

function getTweetContent(req, res, next) {
  const pollId = req.body.pollId;
  const maxCharacterCount = 280;
  if (!pollId) {
    return res.errorHandler('pollId is required parameter', 'TW');
  }
  Controller.getTweetContent(pollId, (error, data) => {
    if (error) {
      return res.errorHandler('Failed to get Tweet message', 'TW');
    }
    if (!data.TWText) {
      // this may contain stoppedId from poll activation
      req.returnData = req.returnData || {};
      return res.successHandler(req.returnData);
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
    next();
  });
}

function getCredentials(req, res, next) {
  const userId = req.userId;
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
          return res.errorHandler('Not authorized to post a tweet', 'TW');
        }
      });
    } else {
      return res.errorHandler('Not authorized to post a tweet', 'TW');
    }
  });
}

function postTweet(req, res, next) {
  const accessToken = req.mediumToken && req.mediumToken.token,
        accessTokenSecret = req.mediumToken && req.mediumToken.secret;

  if (!accessToken || !accessTokenSecret) {
    return res.errorHandler('Not authorized to post a tweet', 'TW');
  }

  Controller.postTweet(accessToken, accessTokenSecret, req.tweetText, (error, data) => {
    if (error) {
      let errorMessage = JSON.parse(error.data) && JSON.parse(error.data).errors[0].message;
      return res.errorHandler(errorMessage, 'TW');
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
      return res.errorHandler('Failed to update Tweet Number', 'TW');
    }
    res.successHandler(req.returnData);
  });
}

function errorHandler(message, source) {
  this.status(400).json({
    error: message,
    source
  });
}

function successHandler(data) {
  this.send(data);
}

function prepareData(req, res, next) {
  req.userId= req.user.id;
  res.errorHandler = errorHandler;
  res.successHandler = successHandler;
  next();
}


export default {
  prepareData,
  tweet () {
  return [getTweetContent, getCredentials, postTweet, updateTweetNumber]
}}
