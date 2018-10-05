import Twitter from 'node-twitter-api';
import MediumToken from '../../models/medium_token';
import Utils from './utils';

const client = Utils.client;
const twitterMediumId = 2;

function haveCredentials(req, res, next) {
  const userId = req.user.id;
  MediumToken.findOrCreate({where: {userId, mediumId: twitterMediumId}})
    .then(mediumTokens => {
      let mediumToken = mediumTokens[0];
      req.mediumToken = mediumToken;
      if (mediumToken && mediumToken.token) {
        Utils.verifyCredentials(mediumToken.token, mediumToken.secret, (data) => {
          if (data) {
            updateUserId({
              mediumToken: req.mediumToken,
              externalUserId: data.id
            }, (err) => {
              if(err) {
                next();
                return;
              }
              res.send({status: true});
            });

          } else {
            next();
          }
        });
      } else {
        next();
      }
    });
}

function updateUserId({mediumToken, externalUserId}, cb) {
  mediumToken.updateAttributes({
    externalUserId,
  }).then(() => {
    cb(null);
  }).catch((err) => {
    cb(err);
  });
}

function getRequestToken(req, res, next) {
  client.getRequestToken(function(err, requestToken, requestTokenSecret, results) {
    if (err) {
      console.log('Twitter getRequestToken failed', err);
      return res.status(500).json({error: 'Twitter Error'});
    }

    req.twitter = {
      requestToken,
      requestTokenSecret
    };

    req.mediumToken && req.mediumToken.updateAttributes({
      requestToken,
      requestSecret: requestTokenSecret
    }).then(() => {
      next();
    }).catch((err) => {
      return res.status(400).json({error: 'Failed to update mediumToken'});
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
      return res.status(400).json({error: 'Failed to get requestToken'});
    });
}

function getAndSaveAccessToken(req, res, next) {
  const requestToken = req.query.oauth_token,
    oauthVerifier = req.query.oauth_verifier,
    requestTokenSecret = req.mediumToken && req.mediumToken.requestSecret;
  if (!requestToken || !oauthVerifier || !requestTokenSecret || !req.mediumToken) return res.status(400);
  client.getAccessToken(requestToken, requestTokenSecret, oauthVerifier, function(error, accessToken, accessTokenSecret, results) {
    if (error) {
      return res.status(400).json({error: 'Failed to get access Token'});
    } else {
      req.mediumToken.updateAttributes({
        token: accessToken,
        secret: accessTokenSecret
      }).then(mediumToken => {
        res.json(mediumToken);
      }).catch(err => {
        return res.status(400).json({error: 'Failed to update medium token'});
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
