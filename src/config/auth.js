import passport from 'passport';
import {Strategy} from 'passport-local';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import Group from '../models/group';

import User from '../api/users/user.model';
import Template from '../models/template';
import Plan from '../models/plan';
import UserTemplate from '../models/user_template';
import PlanLimits from '../models/plan_limit';
import connection from '../modules/DDBConnection';
import UserSettings from '../models/user_settings';
import View from '../models/view';
import {
  AuthenticationError,
  IncorrectUsernameError,
  IncorrectPasswordError,
} from '../lib/errors/auth';

/**
 * Define authentication strategy
 */
function authenticate(email, password) {
  return User.findOne({where: {email}, include: Group}).then((user) => {
    if (!user) throw new IncorrectUsernameError();
    return user.verifyPassword(password)
      .then((valid) => {
        if (!valid) throw new IncorrectPasswordError();
        return user;
      });
  });
}

passport.use(new Strategy({
  usernameField: 'email',
  passwordField: 'password',
}, (email, password, done) => {
  authenticate(email, password)
    .then(user => done(null, user))
    .catch((err) => {
      if (err instanceof AuthenticationError) {
        done(null, false, err);
      } else {
        done(err);
      }
    });
}));

passport.use(new FacebookStrategy(
  {
    clientID: process.env.FACEBOOK_CLIENT_ID,
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL,
    profileFields: ['id', 'emails', 'name'],
  },
  async (accessToken, refreshToken, user, cb) => {
    cb(null, user);
  },
));

export default function(app) {
  app.use(passport.initialize());
}
