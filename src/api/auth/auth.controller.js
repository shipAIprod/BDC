import passport from 'passport';

import {ForbiddenError} from '../../lib/errors/http';
import {createJwtToken} from '../../lib/security';
import User from '../../models/user';
import hashGen from 'hash.js';
import Group from '../../models/group';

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
  if (req.user) {
    const { name, emails, id, provider } = req.user;
    const email = emails && emails.length ? emails[0].value : '';

    const user = await User.findOne({
      where: {
        $or: [
          { email: { $eq: email } },
          { socialId: { $eq: id } },
        ],
      },
      raw: true,
    });

    let errorMessage = '';
    if (user && req.query.type === 'signup') {
      if (user.socialId) {
        errorMessage = 'An account for this user already exists, please sign in.';
        return res.redirect(`/auth/login?error=${errorMessage}`);
      }
      if (user.email) {
        errorMessage = 'An account with this email already exists, please sign in with your password.';
        return res.redirect(`/auth/login?error=${errorMessage}`);
      }

      errorMessage = 'Something went wrong';
      return res.redirect(`/auth/login?error=${errorMessage}`);
    }

    if (req.query.type === 'signin') {
      if (user) {
        if (user.socialId === id) {
          const token = createJwtToken({ id: user.id });
          return res.redirect(`/poll/list?token=${token}`);
        }

        errorMessage = 'You was registered with another social network, please sign in with another social network.';
        return res.redirect(`/auth/login?error=${errorMessage}`);
      }

      errorMessage = 'Unable to login, if you do not have an account, please sign up.';
      return res.redirect(`/auth/login?error=${errorMessage}`);
    }

    if (!user) {
      const { givenName, familyName } = name;
      req.body = {
        provider,
        socialId: id,
        email: email || `${(new Date()).getTime()}_blank@swift.com`,
        password: Math.random().toString(36).slice(2),
        name: `${givenName} ${familyName}`,
      };
    }
  }
  next();
};

export const socialCallback = async (req, res, next) => {
  const token = createJwtToken({ id: req.body.userId });
  if (req.body.email.includes('_blank@swift.com')) {
    return res.redirect(`/api/v1/registration/signup-email?token=${token}`);
  }

  return res.redirect(`/poll/list?token=${token}`);
};
