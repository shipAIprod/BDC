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

function uploadMedia(req, res, next) {
  /**
   * todo do cleanup, this code shouldn't be in 2 places
   * @type {*}
   */
  const accessToken = req.mediumToken && req.mediumToken.token,
    accessTokenSecret = req.mediumToken && req.mediumToken.secret;

  if (!accessToken || !accessTokenSecret) {
    return res.status(400).json({
      error: 'Not authorized to post a tweet',
      source: 'TW'
    });
  }
  // make sure there are images to upload
  let image = '';
  Controller.uploadImage(image, accessToken, accessTokenSecret, (error, data) => {
    if (error) {
      let errorMessage = JSON.parse(error.data) && JSON.parse(error.data).errors[0].message;
      return res.status(400).json({
        error: errorMessage,
        source: 'TW'
      });
    }
    console.log('data.media_id', data);
    if (data.media_id) {
      req.media_id = data.media_id;
      console.log('in if -', req.media_id);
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

  console.log('before assinging', req.media_id);
  const mediaId = req.media_id;
  console.log('------------------------------------------ mediaId', mediaId);
  Controller.postTweet(accessToken, accessTokenSecret, req.tweetText, mediaId, (error, data) => {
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
  return [getTweetContent, getCredentials, uploadMedia, postTweet, updateTweetNumber]
}
