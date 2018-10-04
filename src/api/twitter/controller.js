import MediumToken from '../../models/medium_token';
import Controller from '../../controllers/twitter/index';
import { parseTwitterPoll } from '../../controllers/social/HTMLParser';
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
            req.twitterId = data.id;
            req.screenName = data.screen_name;
            next();
          } else {
            return res.errorHandler('Not authorized with Twitter', 'TW');
          }
        });
      } else {
        return res.errorHandler('Not authorized with Twitter', 'TW');
      }
    });
}

function checkTokens(req, res, next) {
  const accessToken = req.mediumToken && req.mediumToken.token,
    accessTokenSecret = req.mediumToken && req.mediumToken.secret;

  if (!accessToken || !accessTokenSecret) {
    return res.errorHandler('Not authorized with Twitter', 'TW');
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
  req.userId = req.user.id;
  res.errorHandler = (error, source) => {
    res.status(400).json({ error, source });
  };

  res.successHandler = (data) => {
    res.send(data);
  };
  next();
}

function getTweets(req, res) {
  Controller.tweets({
    token: req.accessToken,
    secret: req.accessTokenSecret,
    TwitterUserId: req.twitterId
  }, (err, data) => {
    if(err) {
      console.log('Failed to get tweets:', err);
      return res.status(400).end();
    }
    res.json(data);
  });
}

const getVotesFromTwitterPoll = async (req, res) => {
  const { userId, postId } = req.params;
  const url = `https://twitter.com/${userId}/status/${postId}`;

  try {
    await parseTwitterPoll(url, (result) => {
      res.json(result);
    });
  } catch ({ message }) {
    return res.status(400).json({ message });
  }
};

export default {
  prepareData,
  tweets() {
    return [prepareData, getCredentials, checkTokens, getTweets];
  },
  tweet() {
    return [getTweetContent, getCredentials, checkTokens, uploadMedia, postTweet, updateTweetNumber];
  },
  getVotesFromTwitterPoll,
};
