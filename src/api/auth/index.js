import passport from 'passport';
import randomString from 'crypto-random-string';
import { param as paramValidator } from 'express-validator';
import * as Sentry from '@sentry/node';

import * as securityLib from '../../lib/security';
import * as tokenLib from '../../lib/token';
import * as userLib from '../../lib/users';
import * as templateLib from '../../lib/template';
import * as userSettingLib from '../../lib/userSettings';
import BallotError from '../../lib/errors/BallotError';
import track from '../../lib/providers/tracking';

const basePath = process.env.SERVER_ORIGIN;
const oneHourInSeconds = 3600;
const SUPPORTED_PROVIDERS = ['google', 'facebook', 'microsoft'];

const generateRandomPassword = () => {
  const shuffle = () => Math.random() - 0.5 > 0;

  const lower = randomString({ length: 5 });
  const upper = randomString({ length: 5, type: 'distinguishable' });
  const numeric = randomString({ length: 3, type: 'numeric' });
  const symbols = randomString({ length: 3, characters: '!@#$%^&*' });

  return [...lower, ...upper, ...numeric, ...symbols].sort(shuffle).join('');
};

const socialAuthResponse = ({ id, token, errorMessage }, cb) => {
  if (!id) {
    return cb(null, true);
  }
  const message = token || errorMessage;
  const isError = !token && errorMessage;
  // The browser is acting as a proxy, so save the token for the actual requester
  tokenLib.setMessage({ id, message, isError }, cb);
};

// controllers
const login = (req, res, next) => {
  const ERROR_ID = 'AUTHENTICATION_FAILED';

  passport.authenticate('local', async (err, user) => {
    try {
      if (err) throw new BallotError({ message: err, id: ERROR_ID });

      if (!user) {
        console.log('- user not found -');
        throw new BallotError({
          message: 'Incorrect credentials. Authentication failed.',
          id: ERROR_ID,
          statusCode: 401
        });
      }

      // If user is not verified, return unverified flag instead of throwing error
      // This allows the frontend to redirect to verification page
      if (!user.verified) {
        return res.json({
          unverified: true,
          email: user.email,
          name: user.name || null,
          message: 'Account not verified. Please verify your email to continue.'
        });
      }

      // Normal login flow for verified users
      const token = securityLib.createJwtToken(user.token());
      await track({
        event_type: 'login',
        user_id: user.email,
        event_properties: {
          type: 'email'
        }
      });
      await userSettingLib.updateByUserId({
        userId : user.id,
        data: { last_login_date : Date.now() }
      });
      return res.json({ token, user });
    } catch (err) {
      next(err);
    }
  })(req, res, next);
};

const logout = (req, res) => {
  req.logout();
  res.json({ status: 'success' });
};

const refresh = (req, res, next) => {
  try {
    const { id: userId, revision } = req.token || {};
    if (!userId || !revision) {
      throw new BallotError({
        id: 'REFRESH',
        error: 'MISSED_REQUIRED_PARAMS',
        statusCode: 400
      });
    }
    const elapsedTime = Math.round(Date.now() / 1000) - req.token.iat;
    if (elapsedTime >= oneHourInSeconds) {
      return res.json({
        token: securityLib.createJwtToken({ id: userId, revision })
      });
    }

    return res.sendStatus(200);
  } catch (err) {
    next(err);
  }
};

const attachSocialProfile = async (req, res, next) => {
  try {
    const response = {
      token: null,
      url: basePath
    };
    if (Object.keys(req.query).length) {
      const { email, id, provider, name, type, origin, windowId } = req.query;

      const user = await userLib.findByEmailOrSocialId(email, id);

      let errorMessage = 'Something went wrong. Please try again';

      if (user && type === 'signup') {
        if (user.socialId || user.email) {
          errorMessage =
            'An account for this user already exists, please sign in.';
        }

        response.url +=
          !origin || origin === 'web'
            ? `/auth/login?error=${errorMessage}`
            : `${process.env.API_ROOT}api/v1/ppt/authorization?error=${errorMessage}`;

        return socialAuthResponse(
          { id: windowId, token: response.token, errorMessage },
          (err, sendResponse) => res.json(sendResponse ? response : {})
        );
      }

      if (type === 'signin' && user) {
        if (user.socialId === id && user.provider === provider) {
          response.token = securityLib.createJwtToken(user.token());

          if (req.get('host').includes('chat')) {
            response.url = '/home';
          } else {
            response.url +=
              !origin || origin === 'web'
                ? '/'
                // ? '/poll/list'
                : `${process.env.API_ROOT}api/v1/ppt/main?error=0`;
          }

          return socialAuthResponse(
            { id: windowId, token: response.token },
            (err, sendResponse) => res.json(sendResponse ? response : {})
          );
        }

        if (email && user.email === email && user.provider !== provider) {
          errorMessage =
            'Please sign in with the method you used to initially sign up (one of email, Facebook, Microsoft or Google).';
          response.url +=
            !origin || origin === 'web'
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
            email: email || `${new Date().getTime()}_blank@swift.com`,
            password: generateRandomPassword()
          }
        };

        req.body = req.data;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
};

const socialCallback = async (req, res, next) => {
  try {
    const { planId, origin, windowId } = req.query;
    const response = {
      token: securityLib.createJwtToken(req.user.token()),
      url: basePath
    };
    await userSettingLib.updateByUserId({
      userId : req.data.userId,
      data: { last_login_date : Date.now() }
    });

    Sentry.configureScope((scope) => {
      scope.setTag('host', req.get('host'));
      scope.setTag('planId', req.get('planId'));
      scope.setTag('origin', req.get('origin'));
    });

    if (req.data.email.includes('_blank@swift.com')) {
      response.url += `${
        process.env.API_ROOT
      }api/v1/registration/signup-email?${planId ? `&plandId=${planId}` : ''}`;
    } else if (planId) {
      response.url += `${process.env.API_ROOT}api/v1/registration/signup-payment?planId=${planId}`;
    } else if (req.get('host').includes('chat')) {
      response.url = '/home';
    } else if (!origin || origin === 'web') {
      response.url += '';
      // response.url += '/poll/list';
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
  } catch (err) {
    next(err);
  }
};

const facebookAuth = passport.authenticate('facebook', {
  scope: 'email',
  session: false,
  authType: 'reauthenticate'
});

const googleAuth = passport.authenticate('google', {
  scope: [
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile'
  ],
  session: false,
  prompt: 'select_account'
});

const microsoftAuth = passport.authenticate('microsoft', {
  prompt: 'select_account',
  session: 'false',
});

const authProvider = [
  paramValidator('provider').isIn(SUPPORTED_PROVIDERS),
  (req, res, next) => {
    const { provider } = req.params;
    passport.authenticate(provider, { session: false }, (err, user) => {
      if (err || !user) {
        return res.redirect(
          `${process.env.API_ROOT}api/v1/registration/signup`
        );
      }
      req.user = user;
      next();
    })(req, res, next);
  }
];

const completeSocialAuth = (req, res, next) => {
  try {
    const {
      name: { familyName, givenName },
      emails,
      id,
      provider,
      displayName
    } = req.user;
    const email = emails && emails.length ? emails[0].value : '';
    const name = displayName || `${givenName} ${familyName}`;
    const user = { id, provider, email, name };
    const templateModel = Object.assign(templateLib.getGeneralTemplateModel(), {
      socialAuthLink: `${process.env.API_ROOT}api/v1/auth/social`,
      user: JSON.stringify(user)
    });
    res.render('registration/social-auth-callback-template', templateModel);
  } catch (err) {
    next(err);
  }
};

const initSocialAuth = [
  paramValidator('provider').isIn(SUPPORTED_PROVIDERS),
  (req, res) => {
    const { provider } = req.params;

    const templateModel = Object.assign(templateLib.getGeneralTemplateModel(), {
      socialAuthLink: `${process.env.API_ROOT}api/v1/auth/${provider}`,
      provider
    });
    res.render('registration/social-auth-init-template', templateModel);
  }
];

export default {
  login,
  logout,
  refresh,
  attachSocialProfile,
  socialCallback,
  facebookAuth,
  googleAuth,
  microsoftAuth,
  initSocialAuth,
  completeSocialAuth: [authProvider, completeSocialAuth]
};
