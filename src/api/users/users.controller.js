import { UniqueConstraintError } from 'sequelize/lib/errors';
import User from './user.model';
import Poll from '../../models/poll';
import UserTour from '../../models/user_tour';
import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import UserWidget from '../../models/user_widget';
import UserSettings from '../../models/user_settings';
import Widget from '../../models/widget';
import Asset from '../../models/asset';
import GroupAsset from '../../models/group_asset';
import UserGroup from '../../models/user_group';
import Group from '../../models/group';
import Plan from '../../models/plan';
import Customer from '../../controllers/payment/customer';
import Stripe from 'stripe';
import { BadRequestError, HttpError } from '../../lib/errors/http';

const maxPasswordCharCount = 8;

export function index(req, res) {
  return User.findAll()
    .then(users => res.status(200).json({ users }));
}

export function me(req, res) {
  userInfo(req.user.id, (err, user) => {
    if (err) {
      return res.status(404).end();
    }
    res.json(user);
  });
}

export function userInfo(userId, cb) {
  User.findOne({
      where: {
        id: userId,
      },
      include: [
        Plan,
        Group
      ],
    })
    .then(user => cb(null, user))
    .catch(err => cb(err));
}

/**
 * Register a new user and authenticate the user
 *
 * @param  {Object} req Request
 * @param  {Object} res Result
 * @return {User}   User model
 */
export function create(req, res, next) {
  const registrationData = {};
  /* Check password */
  if (!req.body.password || typeof req.body.password !== 'string' || req.body.password.length < maxPasswordCharCount) {
    const message = `The password length should be at least ${maxPasswordCharCount} characters`;
    return next(new BadRequestError(message));
  }
  registrationData.password = req.body.password;

  /* Check email */
  if (!req.body.email || typeof req.body.email !== 'string') {
    return next(new BadRequestError('Email is not provided'));
  }

  const emailValidity = req.body.email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);
  if (!emailValidity || !emailValidity.length) {
    return next(new BadRequestError('Invalid email'));
  }
  registrationData.email = req.body.email;

  /* Check name */
  if (!req.body.name || typeof req.body.name !== 'string') {
    return next(new BadRequestError('Invalid name'));
  }
  registrationData.name = req.body.name;

  req.body.accountName = null;
  User.create(registrationData)
    .then((user) => {
      req.body.userId = user.id;
      req.body.email = user.email;
      next();
    })
    .catch((err) => {
      if (err instanceof UniqueConstraintError) {
        let message = '';
        const fieldName = err.errors[0] && err.errors[0].path;
        if (fieldName === 'email') {
          message = 'User with the specified email already exists';
        } else if (fieldName === 'accountName') {
          message = 'User with the specified account name exists';
        } else if (fieldName === 'phoneNumber') {
          message = 'User with the specified phone number exists';
        }
        next(new HttpError(message, 409));
      } else {
        next(err);
      }
    });
}

export function getUserTour(req, res) {
  UserTour.findOne({
    where: {
      userId: req.user.id
    }
  })
  .then((tour) => {
    res[tour ? 'json' : 'status'](tour ? tour : 404).end();
  })
  .catch((err) => {
    res.status(500).end();
  });
}

export function saveUserTour(req, res) {
  if(typeof req.body.tour !== 'string' ||
     req.body.tour.length > 300) return res.status(400).end();
  const expectedProps = ['showPollListTour', 'showBillingTour', 'showFeedbackTour', 'showCreatePollTour', 'showCreateQATour', 'showCreateWordCloudTour', 'showRegularDetailsTour', 'showFeedbackDetailsTour', 'showPowerPointEmbedTour'];
  const tourData = {};
  try {
    const rawData = JSON.parse(req.body.tour);
    if(typeof rawData !== 'object') {
      return res.status(400).end();
    }
    expectedProps.forEach(function(prop) {
      if(rawData.hasOwnProperty(prop)) {
        tourData[prop] = rawData[prop];
      }
    });
  } catch(e) {
    return res.status(400).end();
  }

  UserTour.upsert({
    userId: req.user.id,
    tour: JSON.stringify(tourData),
  })
  .then(() => {
    res.status(200).end();
  })
  .catch((err) => {
    console.log('Failed to save user tour:', err);
    res.status(500).end();
  });
}

export function getUserTemplates(req, res) {
  return UserTemplate.findAll({
      where: {
        userId: req.user.id,
      },
    })
    .then((templates) => {
      const templateIds = [];

      for (const template of templates) {
        templateIds.push(template.templateId);
      }
      Template.findAll({
          where: {
            templateId: {
              $in: templateIds,
            },
            type: 'play',
          },
        })
        .then((templatesData) => {
          let count = 0;
          for (const templateData of templatesData) {
            Asset.findOne({ where: { id: templateData.assetId } })
              .then((asset) => {
                templateData.dataValues.image = asset.uri;
                if (count === templatesData.length - 1) {
                  res.status(200).json(templatesData);
                }
                count++;
              });
          }
        });
    });
}

export function getUserWidgetBackgrounds(req, res) {
  return getGroupBackgrounds(req.user.id, (groupBackgrounds) => {
    if (groupBackgrounds && groupBackgrounds.length > 0) {
      res.status(200).json(groupBackgrounds);
    } else {
      Asset.findAll({
        where: {
          type: 'background',
          hidden: false,
        },
      }).then((backgrounds) => {
        res.status(200).json(backgrounds);
      });
    }
  });
}

function getGroupBackgrounds(userId, cb) {
  Asset.findAll({
      where: {
        type: 'background',
      },
      include: [{
        model: GroupAsset,
        include: [{
          model: Group,
          include: [{
            model: UserGroup,
            where: {
              userId,
            },
          }],
        }],
      }],
    })
    .then(cb);
}

export function isUserTemplate(userId, templateId, cb) {
  UserTemplate.findOne({
      where: {
        userId,
        templateId,
      },
      include: {
        model: Template,
        attributes: ['title'],
      },
    })
    .then((data) => {
      if (!data || !data.templates ||
        !data.templates.length || !data.templates[0].title) {
        return cb(true);
      }
      cb(null, data.templates[0].title);
    })
    .catch((err) => {
      cb(err);
    });
}

export function findUserByEmail(req, res, next) {
  if (!req.body.email) {
    res.status(404).json({ error: 'User not found', code: 'EMPTY_EMAIL' });
    return;
  }
  return User.findOne({ where: { email: req.body.email } })
    .then((user) => {
      if (!user) {
        res.status(404).json({ error: 'User not found', code: 'NO_USER' });
        return;
      }
      req.user = user;
      next();
    });
}

export function updateUserPasswordById(req, res, next) {
  if (!req.body.password || !req.userId) {
    next(new BadRequestError({ error: 'missing data' }));
  }

  if (req.body.password.length < maxPasswordCharCount) {
    const message = `The password length should be at least ${maxPasswordCharCount} characters`;
    res.status(400).json({ message, code: 'SHORT_PASS' });
    return;
  }

  User.update({ password: req.body.password }, {
    individualHooks: true,
    where: { id: req.userId },
  }).then((user) => {
    next();
  });
}

export function isFreeAccount(req, res) {
  const userId = req.user.id;
  User.findOne({
    where: { userId },
    include: [
      { model: Plan },
    ],
  }).then((user) => {
    if (user && user.plan && user.plan.price === 0) {
      res.send({ freeUser: true });
    } else {
      res.send({ freeUser: false });
    }
  });
}

export function getUserByAccountName(accountName, cb) {
  User.findOne({ where: { accountName } })
    .then(user => cb(null, user))
    .catch(error => cb(error));
}

export const getUserByPollId = (pollId, cb, getUserId = false) => {
  const attributes = ['accountName', 'phoneNumber', 'logo'];
  getUserId && attributes.push('userId');
  Poll.findOne({
    where: {
      id: pollId
    }
  })
  .then((poll) => {
    User.findOne({
      where: {
        userId: poll.userId
      },
      attributes
    })
    .then(user => cb(user));
  });
};

export const getBasicUserInfoByUserId = (userId, cb) => {
  User.findOne({
    where: {
      userId
    },
    attributes: ['accountName', 'phoneNumber', 'logo']
  })
  .then(user => cb(null, user))
  .catch(error => cb(error));
};

export const setUserLogo = (logo, userId, cb) => {
  User.update({
    logo
  }, {
    where: {
      userId
    }
  })
  .then((response) => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

export function getUserSettings(req, res) {
  const userId = req.user.id;
  UserSettings.findOne({ where: { userId } })
    .then((userSettings) => {
      res.send(userSettings);
    }).catch((err) => {
      res.status(400).end();
    });
}

export function getUserTransactions(req, res) {
  const stripe = Stripe(process.env.stripeSecretKey);
  Customer.getExistingCustomerId(req.user.id, (customerId) => {
    if (customerId) {
      stripe.charges.list({
        limit: 5,
        customer: customerId,
      }, (err, charges) => {
        if (err) {
          console.log('err', err);
          return res.status(400).json({ err: 'Error while getting charges list' });
        }
        res.send(charges);
      });
    } else {
      return res.status(400).json({ err: 'Error while getting charges list' });
    }
  });
}
