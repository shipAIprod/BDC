import Twitter from 'node-twitter-api';
import MediumToken from '../../models/medium_token';

const client = new Twitter({
  consumerKey: process.env.twitterAppKey,
  consumerSecret: process.env.twitterAppSecret,
  callback: process.env.twitterAuthCallback
});
const twitterMediumId = 2;


function verifyCredentials(accessToken, accessTokenSecret, callback) {
  client.verifyCredentials(accessToken, accessTokenSecret, function(error, data, response) {
    if (error) {
      callback(null);
    } else {
      callback(data);
    }
  });
}

function haveCredentials(req, res, next) {
  const userId = req.user.id;
  MediumToken.findOrCreate({where: {userId, mediumId: twitterMediumId}})
    .then(mediumTokens => {
      let mediumToken = mediumTokens[0];
      req.mediumToken = mediumToken;
      if (mediumToken && mediumToken.token) {
        verifyCredentials(mediumToken.token, mediumToken.secret, (data) => {
          if (data) {
            res.send({status: true});
          } else {
            next();
          }
        });
      } else {
        next();
      }
    });
}

function getRequestToken(req, res, next) {
  client.getRequestToken(function(err, requestToken, requestTokenSecret, results) {
    if (err) {
      return res.status(500).json({error: 'Twitter Error'});
    }

    req.twitter = {
      requestToken,
      requestTokenSecret: requestTokenSecret
    };

    req.mediumToken && req.mediumToken.updateAttributes({
      requestToken,
      requestSecret: requestTokenSecret
    }).then(() => {
      next();
    }).catch((err) => {
      return res.status(400).json({error: 'could not update requestTokenSecret'});
    });
  });
}

function getRedirectUrl(req, res, next) {
  return res.json({url: client.getAuthUrl(req.twitter.requestToken)});
}

function getMediumToken(req, res, next) {
  const userId = req.user.id;
  MediumToken.findOne({where: {userId, mediumId: twitterMediumId}})
    .then(mediumToken => {
      req.mediumToken = mediumToken;
      next();
    }).catch((err) => {
      return res.status(400).json({error: 'could not get requestToken'});
    });
}

function getAndSaveAccessToken(req, res, next) {
  const requestToken = req.query.oauth_token,
    oauthVerifier = req.query.oauth_verifier,
    requestTokenSecret = req.mediumToken && req.mediumToken.requestSecret;
  if (!requestToken || !oauthVerifier || !requestTokenSecret || !req.mediumToken) return res.status(400);
  client.getAccessToken(requestToken, requestTokenSecret, oauthVerifier, function(error, accessToken, accessTokenSecret, results) {
    if (error) {
      return res.status(400).json({error: 'could not get access Token'});
    } else {
      req.mediumToken.updateAttributes({
        token: accessToken,
        secret: accessTokenSecret
      }).then(mediumToken => {
        res.json(mediumToken);
      }).catch(err => {
        return res.status(400).json({error: 'Could not update medium token'});
      });
    }
  });
}

export function authenticate() {
  return [haveCredentials, getRequestToken, getRedirectUrl];
}

export function confirm() {
  return [getMediumToken, getAndSaveAccessToken];
}

export function reset(req, res) {
  const userId = req.user.id;
  MediumToken.update({
    token: null
  }, {
    where: {
      userId,
      mediumId: twitterMediumId
    }
  }).then(data => {
    if (data) {
      res.send({});
    } else {
      res.status(400);
    }
  });
}
