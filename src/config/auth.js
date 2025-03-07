import passport from 'passport';
import {Strategy} from 'passport-local';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as MicrosoftStrategy } from 'passport-microsoft';

import Group from '../models/group';
import EndpointSetting from '../models/endpoint_setting';
import Plan from '../models/plan';
import PlanTier from '../models/plan_tier';
import UserSettings from '../models/user_settings';
import FeaturesController from '../controllers/user/feature';
import User from '../api/users/user.model';
import { AuthenticationError, IncorrectUsernameError, IncorrectPasswordError } from '../lib/errors/auth';
import * as userLib from '../lib/users';
import PlanMediumConfig from '../models/plan_medium_config';

/**
 * Define authentication strategy
 */
function authenticate(email, password) {
  return User.findOne({
    where: {
      email
    },
    include: [
      {
        model: Plan,
        include: [PlanTier, PlanMediumConfig]
      }, EndpointSetting, Group, UserSettings
    ]
  }).then((user) => {
    if (!user) throw new IncorrectUsernameError();
    return user.verifyPassword(password)
    .then(async (valid) => {
      if (!valid) throw new IncorrectPasswordError();
      user.dataValues.features = await FeaturesController.getUserFeatures(user.id);
      user.dataValues = {
        ...user.dataValues,
        ...userLib.toJSON(user.dataValues)
      };
      return user;
    });
  });
}

passport.use(new Strategy({
  usernameField: 'email',
  passwordField: 'password',
}, (email, password, done) => {
  authenticate(email, password)
    .then((user) => done(null, user))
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
    proxy: true
  },
  async (accessToken, refreshToken, user, cb) => {
    cb(null, user);
  },
));

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
    userProfileURL: 'https://www.googleapis.com/oauth2/v3/userinfo',
    proxy: true
  },
  (accessToken, refreshToken, user, cb) => {
    cb(null, user);
  },
));

passport.use(
  new MicrosoftStrategy({
    clientID: process.env.MICROSOFT_CLIENT_ID,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
    callbackURL: `${process.env.SERVER_ORIGIN}${process.env.MICROSOFT_CALLBACK_URL}`,
    scope: ['user.read'],
  },
  async (accessToken, refreshToken, user, cb) => {
    cb(null, user);
  },
));

export default function(app) {
  app.use(passport.initialize());
}
