import passport from 'passport';
import randomString from 'crypto-random-string';

import {createJwtToken} from '../../lib/security';
import User from '../../models/user';
import tokenStore from '../../controllers/auth/tokenStore';
import BallotError from '../../lib/errors/BallotError';
import track from '../../lib/providers/tracking';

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
  passport.authenticate('local', async (err, user) => {
    if (err) return next(err);
    if (!user) {
      return next(new BallotError({
        message: 'Incorrect credentials. Authentication failed.',
        id: 'AUTHENTICATION_FAILED',
        statusCode: 401
      }));
    }
    const token = createJwtToken(user.token());
    await track({
      event_type: 'login',
      user_id: user.email,
      event_properties: {
        type: 'email'
      }
    });
    return res.json({ token, user });
  })(req, res, next);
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
          email: email || `${(new Date()).getTime()}_blank@swift.com`,
          password: generateRandomPassword()
        }
      };
      req.body = req.data;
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

  await track({
    event_type: 'login',
    user_id: req.data.email,
    event_properties: {
      type: 'social'
    }
  });
  socialAuthResponse(
    { id: windowId, token: response.token },
    (err, sendResponse) => res.json(sendResponse ? response : {})
  );
};
