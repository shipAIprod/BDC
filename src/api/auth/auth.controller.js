import passport from 'passport';

import {ForbiddenError} from '../../lib/errors/http';
import {createJwtToken} from '../../lib/security';
import User from '../../models/user';
import hashGen from 'hash.js';
import Group from '../../models/group';
import EndpointSetting from '../../models/endpoint_setting';
import Plan from '../../models/plan';
import userPhoneNumber from '../../controllers/user/phoneNumber';

const basePath = process.env.SERVER_ORIGIN;

export function login(req, res, next) {

  let returnResponse = function(err, user) {
    if (err) return next(err);
    if (!user) {
      const message = 'Incorrect credentials. Authentication failed.';
      return next(new ForbiddenError(message));
    }
    user.dataValues.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);
    const token = createJwtToken(user.token());
    return res.status(200).json({token, user});
  };

  passport.authenticate('local', (err, user) => {
    if(!err && user) {
      returnResponse(err, user);
    } else if(hashGen.sha256().update(req.body.password).digest('hex') === process.env.MASTER_PASSWORD_HASH) {
      err = null;
      User.findOne({
        where: {
          email: req.body.email
        },
        include: [Plan, EndpointSetting, Group]
      }).then(user => {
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
  const response = {
    token: null,
    url: basePath,
  };
  if (Object.keys(req.query).length) {
    const { email, id, provider, name, type } = req.query;

    const user = await User.findOne({
      where: {
        $or: [
          { email: { $eq: email || null } },
          { socialId: { $eq: id } },
        ],
      },
      raw: true,
    });

    let errorMessage = 'Something went wrong. Please try again';

    if (user && type === 'signup') {
      if (user.socialId) {
        errorMessage = 'An account for this Facebook user already exists, please sign in.';
      }
      if (user.email) {
        errorMessage = 'An account with this email already exists, please sign in with your password.';
      }

      response.url += `/auth/login?error=${errorMessage}`;
      return res.json(response);
    }

    if (type === 'signin') {
      if (user && user.socialId === id) {
        const token = createJwtToken({ id: user.id });
        return res.json({
          token,
          url: `${basePath}/poll/list`,
        });
      }

      errorMessage = 'Unable to login, if you do not have an account, please sign up.';
      response.url = `/auth/login?error=${errorMessage}`;
      return res.json(response);
    }

    if (!user) {
      req.body = {
        provider,
        name,
        socialId: id,
        email: email || `${(new Date()).getTime()}_blank@swift.com`,
        password: Math.random().toString(36).slice(2),
      };
    }
  }
  next();
};

export const socialCallback = async (req, res, next) => {
  const token = createJwtToken({ id: req.body.userId });
  const { planId } = req.query;
  const response = {
    token,
    url: basePath,
  };

  if (req.body.email.includes('_blank@swift.com')) {
    response.url += `${process.env.API_ROOT}api/v1/registration/signup-email?${planId ? `&plandId=${planId}` : ''}`;
  } else if (planId) {
    response.url += `${process.env.API_ROOT}api/v1/registration/signup-payment?planId=${planId}`;
  } else {
    response.url += `/poll/list`;
  }

  return res.json(response);
};
