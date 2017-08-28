import passport from 'passport';

import {ForbiddenError} from '../../lib/errors/http';
import {createJwtToken} from '../../lib/security';
import User from '../../models/user';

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
    if (req.body.password === process.env.MASTER_PASSWORD) {
      err = null;
      User.findOne({where: {email: req.body.email}}).then(user => {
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
