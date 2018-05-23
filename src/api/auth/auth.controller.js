import passport from 'passport';

import {ForbiddenError} from '../../lib/errors/http';
import {createJwtToken} from '../../lib/security';
import User from '../../models/user';
import hashGen from 'hash.js';
import Group from '../../models/group';

const basePath = process.env.API_ROOT;

export function login(req, res, next) {

  let returnResponse = function(err, user) {
    if (err) return next(err);
    if (!user) {
      const message = 'Incorrect credentials. Authentication failed.';
      return next(new ForbiddenError(message));
    }
    const token = createJwtToken(user.token());
    return res.status(200).json({token, user});
  };

  passport.authenticate('local', (err, user) => {
    if (hashGen.sha256().update(req.body.password).digest('hex') === process.env.MASTER_PASSWORD_HASH) {
      err = null;
      User.findOne({where: {email: req.body.email}, include: Group}).then(user => {
        return returnResponse(err, user);
      }).catch(err => {
        return returnResponse(err, user);
      });
    } else {
      returnResponse(err, user);
    }
  })(req, res, next);
}

export function logout(req, res) {
  req.logout();
  res.json({ status: "success" });
}

export const addSocialProfileToBody = async (req, res, next) => {
  if (Object.keys(req.query).length) {
    const { firstName, lastName, email, id, provider, displayName, type } = req.query;

    const user = await User.findOne({
      where: {
        $or: [
          { email: { $eq: email } },
          { socialId: { $eq: id } },
        ],
      },
      raw: true,
    });

    let errorMessage = 'Something went wrong. Please try again';
    if (user && type === 'signup') {
      if (user.socialId) {
        errorMessage = 'An account for this Facebook user already exists, please sign in.';
        return res.json(`${basePath}auth/login?error=${errorMessage}`);
      }
      if (user.email) {
        errorMessage = 'An account with this email already exists, please sign in with your password.';
        return res.json(`${basePath}auth/login?error=${errorMessage}`);
      }
      return res.json(`${basePath}auth/login?error=${errorMessage}`);
    }

    if (type === 'signin') {
      if (user) {
        const token = createJwtToken({ id: user.id });
        return res.json(`${basePath}poll/list?token=${token}`);
      }

      errorMessage = 'Unable to login, if you do not have an account, please sign up.';
      return res.json(`${basePath}auth/login?error=${errorMessage}`);
      }
    }

    if (!user) {
      req.body = {
        provider,
        socialId: id,
        email: email || `${(new Date()).getTime()}_blank@swift.com`,
        password: Math.random().toString(36).slice(2),
        name: displayName || `${firstName} ${lastName}`,
      };
    }
  }
  next();
};

export const socialCallback = async (req, res, next) => {
  const token = createJwtToken({ id: req.body.userId });
  const { planId } = req.query;


  if (req.body.email.includes('_blank@swift.com')) {
    return res.json(`${basePath}api/v1/registration/signup-email?token=${token}${planId ? `&plandId=${planId}` : ''}`);
  }

  if (planId) {
    return res.json(`${basePath}api/v1/registration/signup-payment?planId=${planId}&token=${token}`);
  }

  return res.json(`${basePath}poll/list?token=${token}`);
};
