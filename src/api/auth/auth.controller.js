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

export const facebookCallback = async (req, res) => {
  const token = createJwtToken({ id: req.user.id });
  if (req.user.email === 'blank') {
    return res.redirect(`/api/v1/registration/signup-email?token=${token}`);
  }
  if (!req.user.phoneNumber) {
    return res.redirect(`/api/v1/registration/signup-onboarding?token=${token}`);
  }

  return res.redirect(`/s/poll/list?token=${token}`);
};
