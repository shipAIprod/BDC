import passport from 'passport';
import randomString from 'crypto-random-string';
import hashGen from 'hash.js';

import * as EmailController from '../email/email.controller';
import {ForbiddenError} from '../../lib/errors/http';
import {createJwtToken} from '../../lib/security';
import * as userLib from '../../lib/users';
import User from '../../models/user';
import Group from '../../models/group';
import EndpointSetting from '../../models/endpoint_setting';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier';
import UserSettings from '../../models/user_settings';
import userPhoneNumber from '../../controllers/user/phoneNumber';
import tokenStore from '../../controllers/auth/tokenStore';
import FeaturesController from '../../controllers/user/feature';
import BallotError from '../../lib/errors/BallotError';

const { Op } = require('sequelize');

const basePath = process.env.SERVER_ORIGIN;
const oneHourInSeconds = 3600;

const generateRandomPassword = () => {
  const shuffle = () => Math.random() - 0.5 > 0;

  const lower = randomString({ length: 5 });
  const upper = randomString({ length: 5, type: 'distinguishable' });
  const numeric = randomString({ length: 3, type: 'numeric' });
  const symbols = randomString({ length: 3, characters: '!@#$%^&*' });

  return [...lower, ...upper, ...numeric, ...symbols]
    .sort(shuffle)
    .join('');
};

export function login(req, res, next) {
  const returnResponse = function(err, user) {
    if (err) return next(err);
    if (!user) {
      const message = 'Incorrect credentials. Authentication failed.';
      return next(new ForbiddenError(message));
    }

    const token = createJwtToken(user.token());
    user = user.dataValues;
    user.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);
    return res.json({token, user});
  };

  passport.authenticate('local', (err, user) => {
    if (!err && user) {
      returnResponse(err, user);
    } else if (hashGen.sha256().update(req.body.password).digest('hex') === process.env.MASTER_PASSWORD_HASH) {
      err = null;
      User.findOne({
        where: {
          email: req.body.email
        },
        include: [
          {
            model: Plan,
            include: [PlanTier]
          },
          EndpointSetting, Group, UserSettings
        ]
      })
        .then(async (populatedUser) => {
          if (populatedUser) {
            const features = await FeaturesController.getUserFeatures(populatedUser.id);
            populatedUser.dataValues.features = features;
            returnResponse(null, populatedUser);
          } else {
            returnResponse(new BallotError({ message: 'User Not Found', id: 'LOGIN_USING_MASTER_PASSWORD', status: 500 }), null);
          }
        })
        .catch(dbError => returnResponse(dbError, user));
    } else {
      returnResponse(err, user);
    }
  })(req, res, next);
}

export async function checkEmail(req, res, next) {
  try {
    const user = await userLib.getByEmail(req.body.email);
    const isPasswordRequired = user && userLib.isPasswordRequired(user) || false;
    res.json({
      isPasswordRequired
    });
    isPasswordRequired && next();
  } catch (e) {
    next(e);
  }
}

export function logout(req, res) {
  req.logout();
  res.json({ status: 'success' });
}

export function refresh(req, res) {
  const userId = req.token && req.token.id;
  const revision = req.token && req.token.revision;
  if (!userId || !revision) {
    return res.status(400).end();
  }
  const elapsedTime = Math.round(Date.now() / 1000) - req.token.iat;
  if (elapsedTime >= oneHourInSeconds) {
    res.json({
      token: createJwtToken({ id: userId, revision })
    });
  } else {
    res.status(200).end();
  }
}

const socialAuthResponse = ({ id, token, errorMessage }, cb) => {
  if (!id) {
    return cb(null, true);
  }
  const message = token || errorMessage;
  const isError = !token && errorMessage;
  // The browser is acting as a proxy, so save the token for the actual requester
  tokenStore.setMessage({ id, message, isError }, cb);
};

export const attachSocialProfile = async (req, res, next) => {
  const response = {
    token: null,
    url: basePath
  };
  if (Object.keys(req.query).length) {
    const { email, id, provider, name, type, origin, windowId } = req.query;

    const user = await User.findOne({
      where: {
        [Op.or]: [
          { email: email || null },
          { socialId: id },
        ],
      }
    });

    let errorMessage = 'Something went wrong. Please try again';

    if (user && type === 'signup') {
      if (user.socialId || user.email) {
        errorMessage = 'An account for this user already exists, please sign in.';
      }

      response.url += (!origin || origin === 'web')
        ? `/auth/login?error=${errorMessage}`
        : `${process.env.API_ROOT}api/v1/ppt/authorization?error=${errorMessage}`;

      return socialAuthResponse(
        { id: windowId, token: response.token, errorMessage },
        (err, sendResponse) => res.json(sendResponse ? response : {})
      );
    }

    if (type === 'signin' && user) {
      if (user.socialId === id && user.provider === provider) {
        response.token = createJwtToken(user.token());
        response.url += (!origin || origin === 'web')
          ? '/poll/list'
          : `${process.env.API_ROOT}api/v1/ppt/main?error=0`;

        return socialAuthResponse(
          { id: windowId, token: response.token },
          (err, sendResponse) => res.json(sendResponse ? response : {})
        );
      }

      if (email && user.email === email && user.provider !== provider) {
        errorMessage = 'Please sign in with the method you used to initially sign up (one of email, Facebook, or Google).';
        response.url += (!origin || origin === 'web')
          ? `/auth/login?error=${errorMessage}`
          : `${process.env.API_ROOT}api/v1/ppt/authorization?error=${errorMessage}`;

        return socialAuthResponse(
          { id: windowId, token: response.token, errorMessage },
          (err, sendResponse) => res.json(sendResponse ? response : {})
        );
      }
    }

    if (!user) {
      req.data = req.data || {};
      req.data = {
        ...req.data,
        ...{
          provider,
          name,
          socialId: id,
          email: email || `${(new Date()).getTime()}_blank@swift.com`
        }
      };
    }
  }
  next();
};

export const socialCallback = async (req, res) => {
  const { planId, origin, windowId } = req.query;
  const response = {
    token: createJwtToken(req.user.token()),
    url: basePath,
  };

  if (req.data.email.includes('_blank@swift.com')) {
    response.url += `${process.env.API_ROOT}api/v1/registration/signup-email?${planId ? `&plandId=${planId}` : ''}`;
  } else if (planId) {
    response.url += `${process.env.API_ROOT}api/v1/registration/signup-payment?planId=${planId}`;
  } else if (!origin || origin === 'web') {
    response.url += '/poll/list';
  } else {
    response.url += `${process.env.API_ROOT}api/v1/ppt/main?error=0`;
  }

  socialAuthResponse(
    { id: windowId, token: response.token },
    (err, sendResponse) => res.json(sendResponse ? response : {})
  );
};
