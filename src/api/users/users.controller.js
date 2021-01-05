import Stripe from 'stripe';
import hash from 'hash.js';
import { body as checkBody } from 'express-validator';
import { UniqueConstraintError } from 'sequelize/lib/errors';

import connection from '../../modules/DDBConnection';
import User from './user.model';
import Poll from '../../models/poll';
import UserTour from '../../models/user_tour';
import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import UserSettings from '../../models/user_settings';
import EndpointSetting from '../../models/endpoint_setting';
import Asset from '../../models/asset';
import UserGroup from '../../models/user_group';
import Group from '../../models/group';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier';
import PlanMediumConfig from '../../models/plan_medium_config';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as UserHelper from '../../helpers/user';
import Customer from '../../controllers/payment/customer';
import userPhoneNumber from '../../controllers/user/phoneNumber';
import Tour from '../../controllers/model/tour';
import userEventCode from '../../controllers/user/eventCode';
import { BadRequestError, HttpError } from '../../lib/errors/http';
import { INVALID_PASSWORD_ERROR_MESSAGE } from '../../helpers/password.helper';
import FeaturesController from '../../controllers/user/feature';
import inboundVotersLib from '../../lib/inboundVoters';

const { Op } = require('sequelize');

export function index(req, res) {
  return User.findAll()
    .then(users => res.status(200).json({ users }));
}

export const me = async (req, res) => {
  try {
    res.json(req.user);
  } catch (err) {
    res.sendStatus(404);
  }
};

// TODO: delete this method and use userInfo (promise supported) instead
export function userInfoDeprecated(userId, cb, slim = true) {
  User.findOne({
    where: {
      id: userId,
    },
    include: [
      {
        model: Plan,
        include: [PlanTier],
      },
      Group,
      EndpointSetting,
      UserSettings,
    ],
  })
    .then((user) => {
      if (user) {
        UserHelper.censorUserData(user.dataValues, true);
        user.dataValues.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);
        if (slim) {
          user = user.toJSON();
        }
      }
      cb(null, user);
    })
    .catch(err => cb(err));
}

export const userInfo = async (userId, slim = true) => {
  const user = await User.findOne({
    where: {
      id: userId
    },
    include: [
      {
        model: Plan,
        include: [PlanTier, PlanMediumConfig]
      },
      Group,
      EndpointSetting,
      UserSettings
    ]
  });

  const features = await FeaturesController.getUserFeatures(userId);
  user.dataValues.features = features;
  if (user) {
    UserHelper.censorUserData(user.dataValues, true);
    user.dataValues.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);

    if (slim) {
      return user.toJSON();
    }
  }

  return user;
};

const hasSpecialCharacter = (str) => /[~`!#@$%\^&*+=\-\[\]\\';,/{}|\\":<>\?]/g.test(str);

/**
 * Register a new user and authenticate the user
 *
 * @param  {Object} req Request
 * @param  {Object} res Result
 * @return {User}   User model
 */
export const create = async (req, res, next) => {
  try {
    const { password, email, name, socialId, provider } = req.body;

    const registrationData = {};
    /* Check password */
    if (typeof password !== 'string' || password.length < 8 || password.length > 72 || !hasSpecialCharacter(password)) {
      return next(new BadRequestError(INVALID_PASSWORD_ERROR_MESSAGE));
    }
    registrationData.password = password;

    /* Check email */
    if (!email || typeof email !== 'string') {
      return next(new BadRequestError('Email is not provided'));
    }

    const emailValidity = email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);
    if (!emailValidity || !emailValidity.length) {
      return next(new BadRequestError('Invalid email'));
    }
    registrationData.email = email;

    /* Check name */
    if (!name || typeof name !== 'string') {
      return next(new BadRequestError('Invalid name'));
    }
    registrationData.name = name;

    /* Check social credentials */
    if (socialId && provider) {
      registrationData.socialId = socialId;
      registrationData.provider = provider;
    }

    req.body.accountName = null;

    const user = await User.create(registrationData);

    req.body.userId = user.id;
    req.body.email = user.email;

    req.user = user;

    next();
  } catch (err) {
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
  }
};

export const setEventCode = async (req, res, next) => {
  try {
    await userEventCode.assignNew({
      userId: req.body.userId
    });
    next();
  } catch(e) {
    console.log('Failed setEventCode', e);
    res.status(500).end();
  }
};

export function getUserTour(req, res) {
  UserTour.findOne({
    where: {
      userId: req.user.id,
    },
  })
  .then((tour) => {
    res[tour ? 'json' : 'status'](tour || 404).end();
  })
  .catch((err) => {
    res.status(500).end();
  });
}

export function saveUserTour(req, res) {
  if (typeof req.body.tour !== 'string' ||
     req.body.tour.length > 300) return res.status(400).end();
  const expectedProps = Object.keys(Tour.get());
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
    console.log('Failed to save tour data: Corrupted JSON');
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
  UserTemplate.findAll({
    where: {
      userId: req.user.id,
    },
  })
  .then((templates) => {
    const templateIds = [];
    const pollTypeToTemplateType = {
      poll: {
        type: 'play',
      },
      qa: {
        type: 'feedback',
        class: 'qa',
      },
      wordCloud: {
        type: 'feedback',
        class: 'wordCloud',
      },
    };
    const templateCriteria = {
      templateId: {
        [Op.in]: [],
      },
      type: 'play',
    };
    if (req.query.type && pollTypeToTemplateType[req.query.type]) {
      if (pollTypeToTemplateType[req.query.type].type) {
        templateCriteria.type = pollTypeToTemplateType[req.query.type].type;
      }
      if (pollTypeToTemplateType[req.query.type].class) {
        templateCriteria.class = pollTypeToTemplateType[req.query.type].class;
      }
    }
    for (const template of templates) {
      templateIds.push(template.templateId);
    }
    templateCriteria.templateId = { [Op.in]: templateIds };
    Template.findAll({
      where: templateCriteria,
    })
    .then((templatesData) => {
      if (!templatesData || !templatesData.length) {
        return res.status(404).end();
      }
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
  })
  .catch((err) => {
    console.log('Failed to get user templates:', err);
    res.status(400).end();
  });
}

function getGroupIds(groups) {
  const groupIds = [];
  for(let i = 0; i < groups.length; ++i) {
    groupIds.push(groups[i].groupId);
  }
  return groupIds;
}

const getPublicBackgrounds = (cb) =>
  Asset.findAll({
    where: {
      type: 'background',
      hidden: false,
    },
    raw: true
  });

const getUserBackgrounds = (userId) =>
  Asset.findAll({
    where: {
      type: 'background',
    },
    include: [{
      model: User,
      where: {
        userId,
      },
    }],
    raw: true
  });

const getGroupBackgrounds = (groupIds, cb) =>
  Asset.findAll({
    where: {
      type: 'background',
    },
    include: [{
      model: Group,
      where: {
        groupId: {
          [Op.in]: groupIds
        }
      }
    }],
    raw: true
  });

export const getUserWidgetBackgrounds = async (req, res) => {
  const isExcludedBackground = (bg) => {
    const excludedBackgroundLabels = [
      'American Flag Light',
      'Big Game',
      'White House'
    ];

    return excludedBackgroundLabels.includes(bg.label);
  };

  const backgrounds = [];

  const appendBackgrounds = (newbackgrounds, owner) => {
    newbackgrounds = newbackgrounds || [];
    newbackgrounds.map((background) => {
      background.owner = owner;

      if (!isExcludedBackground(background)) {
        backgrounds.push(background);
      }
    });
  };

  try {
    appendBackgrounds(await getUserBackgrounds(req.user.id), 'user');
    const groupBackgrounds = await getGroupBackgrounds(getGroupIds(req.user.groups));
    appendBackgrounds(groupBackgrounds, 'group');
    if(!groupBackgrounds || !groupBackgrounds.length) {
      appendBackgrounds(await getPublicBackgrounds(), 'public');
    }
  } catch(e) {
    console.log('Failed getUserBackgrounds', e);
  }
  res.json(backgrounds);
};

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
  .catch((err) => cb(err));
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

export const updateUserPasswordById = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password || !req.userId) {
      return next(new BadRequestError({ error: 'missing data' }));
    }

    if (typeof password !== 'string' || password.length < 8 || password.length > 72 || !hasSpecialCharacter(password)) {
      return res.status(400).json({
        error: INVALID_PASSWORD_ERROR_MESSAGE,
        code: 'INVALID_PASSWORD'
      });
    }

    await User.update(
      { password },
      {
        individualHooks: true,
        where: {
          id: req.userId
        }
      }
    );

    next();
  } catch (err) {
    err.status = 500;
    next(err);
  }
};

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
    .then((user) => {
      if (user) {
        user = user.dataValues;
        user.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);
      }
      cb(null, user);
    })
    .catch(error => cb(error));
}

export const getUserByPollId = (pollId, cb) =>
  Poll.findOne({
    where: {
      id: pollId,
    },
  })
  .then((poll) => userInfoDeprecated(poll.userId, cb, true))
  .catch((err) => {
    console.log('getUserByPollId: Failed', err);
    cb(err);
  });

export const getBasicUserInfoByPollId = (pollId, cb, getUserId = false) => {
  const attributes = ['accountName', 'eventCode', 'phoneNumber', 'countryCode', 'logo'];
  getUserId && attributes.push('userId');
  Poll.findOne({
    where: {
      id: pollId,
    },
  })
  .then((poll) =>
    User.findOne({
      where: {
        userId: poll.userId,
      },
      attributes,
    })
    .then((user) => {
      if (user) {
        user = user.dataValues;
        user.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);
      }
      cb(user);
    })
  )
  .catch((err) => {
    console.log('getBasicUserInfoByPollId: Failed', err);
    cb(null);
  });
};

export const getBasicUserInfoByUserId = (userId, cb) => {
  User.findOne({
    where: {
      userId,
    },
    attributes: ['accountName', 'eventCode', 'phoneNumber', 'countryCode', 'logo'],
  })
  .then((user) => {
    if (user) {
      user = user.dataValues;
      user.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);
    }
    cb(null, user);
  })
  .catch(error => cb(error));
};

export const setUserLogo = (logo, userId, cb) => {
  User.update({
    logo,
  }, {
    where: {
      userId,
    },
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

export const getUserTransactions = async (req, res, next) => {
  try {
    const stripe = Stripe(process.env.stripeSecretKey);
    const customerId = await Customer.getExistingCustomerId(req.user.id);
    if (customerId) {
      stripe.charges.list({
        limit: 50,
        customer: customerId,
      }, (err, charges) => {
        if (err) {
          console.log('err', err);
          return res.status(400).json({ err: 'Error while getting charges list' });
        }
        charges.data.forEach(charge =>
          charge.card = (charge.payment_method_details || {}).card
        );
        res.send(charges);
      });
    } else {
      return res.status(400).json({ err: 'Error while getting charges list' });
    }
  } catch (error) {
    next(error);
  }
};

export const changeAccountEmail = async (req, res) => {
  const { id: userId } = req.user;
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ err: 'You should specify email.' });
  }

  let user = await User.findOne({
    where: { email },
    raw: true,
  });

  if (user) {
    return res.status(400).json({ err: 'User with this email exists. Please try to sign in' });
  }

  user = await User.findByPk(userId);
  if (!user) return res.status(404).json({ err: 'User not found' });
  let updateUser = await User.update(
    { email },
    { where: { userId } },
  );
  if(!updateUser) return res.json(updateUser);

  updateUser = await connection.update({
    TableName: 'user-info',
    Key: {
      userId: +userId,
    },
    UpdateExpression: 'set email = :email',
    ExpressionAttributeValues: {
      ':email': email,
    },
    ReturnValues: 'ALL_NEW',
  }).promise();
  res.json(updateUser);
};

export const isUserDeletionAuthTokenValid = (req, res, next) => {
  const token = hash.sha256().update(req.get('token')).digest('hex');
  token === process.env.CRON_AUTH_TOKEN_HASH ? next() : res.status(401).end();
};

export const getUserTwilioData = async (userId) => {
  try {
    const user = await User.findOne({
      where: {
        userId
      },
      include: [ UserSettings ]
    });
    const { email, phoneNumber, countryCode, user_setting: {phoneSID, messagingSid} } = user;
    return { email, phoneNumber, countryCode, phoneSID, messagingSid };
  } catch (error) {
    console.log('Failed to get User data');
    return {};
  }
};

export const getUserByCustomerId = (stripeCustomerId) =>
  User.findOne({
    include: [{
      model: UserSettings,
      where: {
        stripeCustomerId
      }
    }]
  });

export const getFeaturesForCurrentUser = async (req, res, next) => {
  try {
    const features = await FeaturesController.getUserFeatures(req.user.id);
    res.json(features);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export const getFeaturesByUserId = async (req, res, next) => {
  try {
    const {
      userId
    } = req.query;
    const features = await FeaturesController.getUserFeatures(userId);
    res.json(features);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export const setProperty = async (req, res, next) => {
  try {
    const allowedProperties = [
      'audienceQa',
      'feedbackUpvotingEnabled',
      'feedbackModerationEnabled',
      'profanityFilterEnabled',
      'anonymityEnabled',
      'chat'
    ];
    const {
      body: {
        propertyName,
        key,
        value
      },
      user: {
        id: userId
      }
    } = req;
    if (allowedProperties.indexOf(propertyName) === -1) {
      return res.sendStatus(403);
    }
    await FeaturesController.setProperty({
      propertyName,
      key,
      value,
      userId
    });
    res.send();
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export const addInboundVoters = [
  checkBody('phoneNumbers').isArray().not().isEmpty(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: {
          id: userId
        },
        body: {
          phoneNumbers
        }
      } = req;
      res.sendStatus(200);
      await inboundVotersLib.batchAdd(userId, phoneNumbers);
    } catch (e) {
      next(e);
    }
  }
];

export const allowedToRemoveVoter = async (req, res, next) => {
  try {
    const {
      params: {
        voterId
      },
      user: {
        id: userId
      }
    } = req;
    await inboundVotersLib.checkOwner(userId, voterId);
    next();
  } catch (e) {
    next(e);
  }
};

export const removeInboundVoter = async (req, res, next) => {
  try {
    const {
      voterId
    } = req.params;
    res.sendStatus(200);
    await inboundVotersLib.removeVoter(voterId);
  } catch (e) {
    next(e);
  }
};

export const removeAllInboundVoters = async (req, res, next) => {
  try {
    res.sendStatus(200);
    await inboundVotersLib.removeAll();
  } catch (e) {
    next(e);
  }
};