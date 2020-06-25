import hash from 'hash.js';
import { UniqueConstraintError } from 'sequelize/lib/errors';
import connection from '../../modules/DDBConnection';
import User from './user.model';
import Poll from '../../models/poll';
import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import UserSettings from '../../models/user_settings';
import EndpointSetting from '../../models/endpoint_setting';
import Asset from '../../models/asset';
import Group from '../../models/group';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier';
import * as UserHelper from '../../helpers/user';
import Customer from '../../controllers/payment/customer';
import userPhoneNumber from '../../controllers/user/phoneNumber';
import Tour from '../../controllers/model/tour';
import userEventCode from '../../controllers/user/eventCode';
import { BadRequestError, HttpError } from '../../lib/errors/http';
import { isStongPassword, INVALID_PASSWORD_ERROR_MESSAGE } from '../../helpers/password.helper';
import { Op } from 'sequelize';
import BallotError from '../../lib/errors/BallotError';
import userLib from '../../lib/users';
import userTourLib from '../../lib/userTours';
import { body as checkBody } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import stripePaymentProviderLib from '../../lib/providers/payment/stripe';

const index = async (req, res, next) => {
  try {
    req.data.users = await userLib.findAll();
    next();
  } catch (e) {
    next(e);
  }
};

// TODO: delete this method and use userInfo (promise supported) instead
const userInfoDeprecated = (userId, cb, slim = true) => {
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
    .catch((err) => cb(err));
};

const userInfo = async (userId, slim = true) => {
  const user = await User.findOne({
    where: {
      id: userId
    },
    include: [
      {
        model: Plan,
        include: [PlanTier]
      },
      Group,
      EndpointSetting,
      UserSettings
    ]
  });

  if (user) {
    UserHelper.censorUserData(user.dataValues, true);
    user.dataValues.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);

    if (slim) {
      return user.toJSON();
    }
  }

  return user;
};

/**
 * Register a new user and authenticate the user
 *
 * @param  {Object} req Request
 * @param  {Object} res Result
 * @return {User}   User model
 */
const create = async (req, res, next) => {
  try {
    const { password, email, name, socialId, provider } = req.body;

    const registrationData = {};
    /* Check password */
    if (!password || typeof password !== 'string' || !isStongPassword(password)) {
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

const setEventCode = async (req, res, next) => {
  try {
    await userEventCode.assignNew({
      userId: req.body.userId
    });
    next();
  } catch (e) {
    console.log('Failed setEventCode', e);
    res.status(500).end();
  }
};

const getUserTour = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          id: userId
        }
      }
    } = req;
    const tour = await userTourLib.getUserTour(userId);
    if (tour) {
      return res.json(tour);
    }

    res.sendStatus(404);
  } catch (e) {
    next(e);
  }
};

const saveUserTour = [
  checkBody('tour').isString().not().isEmpty().isLength({ max: 300 }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: {
          tour
        },
        data: {
          user: {
            id: userId
          }
        }
      } = req;

      const expectedProps = Object.keys(Tour.get());
      const tourData = {};

      try {
        const rawData = JSON.parse(tour);
        if (typeof rawData !== 'object') {
          throw new Error('invalid type');
        }
        expectedProps.forEach(function(prop) {
          if (rawData.hasOwnProperty(prop)) {
            tourData[prop] = rawData[prop];
          }
        });
      } catch (e) {
        throw new BallotError({ message: e, id: 'USER_SAVE_TOUR_CORRUPT', statusCode: 400 });
      }

      await userTourLib.saveUserTour({ userId, tourData });
      res.sendStatus(200);
    } catch(e) {
      next(e);
    }
  }
];

const getUserTemplates = async (req, res, next) => {
  try {
    const {
      query: {
        type
      },
      data: {
        user: {
          id: userId
        }
      }
    } = req;
    
    const templates = await UserTemplate.findAll({
      where: {
        userId,
      },
    });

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
    if (type && pollTypeToTemplateType[type]) {
      if (pollTypeToTemplateType[type].type) {
        templateCriteria.type = pollTypeToTemplateType[type].type;
      }
      if (pollTypeToTemplateType[type].class) {
        templateCriteria.class = pollTypeToTemplateType[type].class;
      }
    }
    for (const template of templates) {
      templateIds.push(template.templateId);
    }
    templateCriteria.templateId = { [Op.in]: templateIds };

    const templatesData = await Template.findAll({
      where: templateCriteria,
    });
    
    if (!templatesData || !templatesData.length) {
      throw new BallotError({ message: 'template data not found', id: 'USERS_GET_TEMPLATES_NOT_FOUND', statusCode: 404 });
    }

    let count = 0;
    for (const templateData of templatesData) {
      const asset = await Asset.findOne({ where: { id: templateData.assetId } });
      templateData.dataValues.image = asset.uri;
      if (count === templatesData.length - 1) {
        break;
      }
      count++;
    }

    res.json(templatesData);
  } catch(e) {
    next(e);
  }
};

const getGroupIds = (groups) => {
  const groupIds = [];
  for (let i = 0; i < groups.length; ++i) {
    groupIds.push(groups[i].groupId);
  }
  return groupIds;
};

const getPublicBackgrounds = () =>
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

const getGroupBackgrounds = (groupIds) =>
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

const getUserWidgetBackgrounds = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          id: userId,
          groups
        }
      }
    } = req;

    const excludedBackgroundLabels = [
      'American Flag Light',
      'Big Game',
      'White House'
    ];

    const backgrounds = [];

    const appendBackgrounds = (newbackgrounds = [], owner) =>
      newbackgrounds.filter((background) =>
        !excludedBackgroundLabels.some((label) => 
          label.includes(background.label)
        )
      ).forEach((background) => {
        background.owner = owner;
        backgrounds.push(background);
      });

    appendBackgrounds(await getUserBackgrounds(userId), 'user');
    const groupBackgrounds = await getGroupBackgrounds(getGroupIds(groups));
    appendBackgrounds(groupBackgrounds, 'group');
    if (!groupBackgrounds || !groupBackgrounds.length) {
      appendBackgrounds(await getPublicBackgrounds(), 'public');
    }

    res.json(backgrounds);
  } catch(e) {
    next(e);
  }
};

const isUserTemplate = (userId, templateId, cb) => {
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
};

const findUserByEmail = (req, res, next) => {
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
};

const updateUserPasswordById = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password || !req.userId) {
      return next(new BadRequestError({ error: 'missing data' }));
    }

    if (!isStongPassword(password)) {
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
    res.sendStatus(500);
  }
};

const isFreeAccount = (req, res, next) => {
  try {
    const {
      data: {
        user: {
          isFreeAccount: freeUser
        }
      }
    } = req;
    res.json({ freeUser });
  } catch(e) {
    next(e);
  }
};

const getUserByAccountName = (accountName, cb) => {
  User.findOne({ where: { accountName } })
    .then((user) => {
      if (user) {
        user = user.dataValues;
        user.formattedPhoneNumber = userPhoneNumber.format(user.phoneNumber, user.countryCode);
      }
      cb(null, user);
    })
    .catch((error) => cb(error));
};

const getUserByPollId = (pollId, cb) =>
  Poll.findOne({
    where: {
      id: pollId,
    },
  })
  .then((poll) => userInfoDeprecated(poll.userId, cb, true))
  .catch((err) => {
    cb(err);
  });

const getBasicUserInfoByPollId = (pollId, cb, getUserId = false) => {
  const attributes = ['accountName', 'eventCode', 'phoneNumber', 'countryCode', 'logo'];
  if (getUserId) {
    attributes.push('userId');
  }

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

const getBasicUserInfoByUserId = (userId, cb) => {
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
  .catch((error) => cb(error));
};

const getUserSettings = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          id: userId
        }
      }
    } = req;
    res.json(await UserSettings.findOne({ where: { userId } }));
  } catch(e) {
    next(e);
  }
};

const getUserTransactions = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          id: userId
        }
      }
    } = req;
    const customerId = await Customer.getExistingCustomerId(userId);

    if (!customerId) {
      throw new BallotError({ message: 'customer id not found', id: 'USER_GET_TRANSACTIONS_CUSTOMER_ID', statusCode: 400 });
    }

    const charges = await stripePaymentProviderLib.getChargesList({ customerId });
    charges.data.forEach((charge) => {
      charge.card = (charge.payment_method_details || {}).card;
    });

    res.json(charges);
  } catch(e) {
    next(e);
  }
};

const changeAccountEmail = async (req, res) => {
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
  if (!updateUser) return res.json(updateUser);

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

const isUserDeletionAuthTokenValid = (req, res, next) => {
  const token = hash.sha256().update(req.get('token')).digest('hex');
  if (token === process.env.CRON_AUTH_TOKEN_HASH) {
    return next();
  }

  res.status(401).end();
};

const getUserTwilioData = async (userId) => {
  try {
    const user = await User.findOne({
      where: {
        userId
      },
      include: [UserSettings]
    });
    const { email, phoneNumber, countryCode, user_setting: {phoneSID, messagingSid} } = user;
    return { email, phoneNumber, countryCode, phoneSID, messagingSid };
  } catch (error) {
    console.log('Failed to get User data');
    return {};
  }
};

const attachToRequest = async (req, res, next, userId) => {
  try {
    const {
      user: {
        id: authUserId
      }
    } = req;
    req.data = req.data || {};
    req.data.user = await userLib.getOne(userId === 'me' ? authUserId : userId);
    if (!req.data.user) {
      throw new BallotError({ message: 'user not found', id: 'USER_NOT_FOUND', statusCode: 404 });
    }
    next();
  } catch (e) {
    next(e);
  }
};

const toJSON = (req, res) => {
  const {
    data: {
      user,
      users
    }
  } = req;
  if (user) {
    return res.json(user);
  }
  if (users) {
    return res.json(users);
  }

  res.sendStatus(200);
};

module.exports = {
  index,
  userInfoDeprecated,
  userInfo,
  create,
  setEventCode,
  getUserTour,
  saveUserTour,
  getUserTemplates,
  getUserWidgetBackgrounds,
  isUserTemplate,
  findUserByEmail,
  updateUserPasswordById,
  isFreeAccount,
  getUserByAccountName,
  getUserByPollId,
  getBasicUserInfoByPollId,
  getBasicUserInfoByUserId,
  getUserSettings,
  getUserTransactions,
  changeAccountEmail,
  isUserDeletionAuthTokenValid,
  getUserTwilioData,
  attachToRequest,
  toJSON
};
