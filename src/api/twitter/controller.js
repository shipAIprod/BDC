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
    const tweetNumber = data.numTweetReposts && ++data.numTweetReposts;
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
  const userId = req.userId;
  MediumToken.findOne({
      where: {
        userId,
        mediumId: twitterId,
      },
    })
    .then((mediumToken) => {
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

function checkTokens(req, res, next) {
  const accessToken = req.mediumToken && req.mediumToken.token,
    accessTokenSecret = req.mediumToken && req.mediumToken.secret;

  if (!accessToken || !accessTokenSecret) {
    return res.errorHandler('Not authorized to post a tweet', 'TW');
  }
  req.accessToken = accessToken;
  req.accessTokenSecret = accessTokenSecret;
  next();
}

function uploadMedia(req, res, next) {
  if (!req.tweetImage) {
    return next();
  }
  const image = process.env.UPLOADS_BASE_PATH + req.tweetImage;
  Controller.uploadImage(image, req.accessToken, req.accessTokenSecret, (error, data) => {
    if (error && error.data) {
      const errorData = JSON.parse(error.data);
      const errorMessage = errorData && errorData.errors[0].message;
      return res.errorHandler(errorMessage, 'TW');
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
      const errorData = JSON.parse(error.data);
      const errorMessage = errorData && errorData.errors[0].message;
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

function prepareData(req, res, next) {
  const self = this;
  req.userId = req.user.id;
  res.errorHandler = (error, source) => {
    self.status(400).json({ error, source });
  };

  res.successHandler = (data) => {
    self.send(data);
  };
  next();
}

export default {
  prepareData,
  tweet() {
    return [getTweetContent, getCredentials, checkTokens, uploadMedia, postTweet, updateTweetNumber];
  }
};
