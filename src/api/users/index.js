import hash from 'hash.js';
import { body as checkBody } from 'express-validator';
import { Op } from 'sequelize';
import { UniqueConstraintError } from 'sequelize/lib/errors';
import User from '../../models/user';
import UserTemplate from '../../models/user_template';
import UserTemplateProperties from '../../models/user_template_properties';
import Template from '../../models/template';
import UserSettings from '../../models/user_settings';
import Asset from '../../models/asset';
import Customer from '../../controllers/payment/customer';
import Tour from '../../controllers/model/tour';
import userEventCode from '../../controllers/user/eventCode';
import { BadRequestError, HttpError } from '../../lib/errors/http';
import { INVALID_PASSWORD_ERROR_MESSAGE } from '../../helpers/password.helper';
import BallotError from '../../lib/errors/BallotError';
import * as userLib from '../../lib/users';
import * as userTourLib from '../../lib/userTours';
import { getTemplateDefaults } from '../../lib/userTemplates/defaults';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as stripePaymentProviderLib from '../../lib/providers/payment/stripe';
import * as assetLib from '../../lib/assets';
import * as planLib from '../../lib/plans';
import * as featureLib from '../../lib/features';
import FeaturesController from '../../controllers/user/feature';
import inboundVotersLib from '../../lib/inboundVoters';
import gameController from '../../controllers/gamification';
import * as gamificationLib from '../../lib/gamification';
import * as userInfoDDBLib from '../../lib/userInfo';
import adminDeleteUserController from '../../controllers/admin/deleteUser';
import twilioController from '../../controllers/twilio/messagingService';
import * as userController from '../../controllers/admin/userControls';
import clients from '../event/clients';
import track from '../../lib/providers/tracking';
import { sendEmail } from '../../api/email/email.controller';
import {
  sendReminderForUser,
  runVerificationReminderJob,
} from '../../lib/verificationReminder';
const jwt = require('jsonwebtoken');
const SET_PROPERTY_ALLOWED_KEYS = Object.freeze([
  'audienceQa',
  'feedbackUpvotingEnabled',
  'feedbackModerationEnabled',
  'profanityFilterEnabled',
  'anonymityEnabled',
  'chat',
  'autoShowRepliesEnabled',
]);
const HAS_SPECIAL_CHARACTER_PATTERN = /[~`!#@$%\^&*+=\-\[\]\\';,/{}|\\":<>\?]/;
const hasSpecialCharacter = (str) => HAS_SPECIAL_CHARACTER_PATTERN.test(str, 'g');

/** Template IDs for which we load `user_template_properties` (Vue store / client config). */
const TEMPLATE_IDS_WITH_USER_PROPERTIES = new Set([0, 1, 2, 3, 28, 82]);
export const index = async (req, res, next) => {
  try {
    req.data.users = await userLib.findAll();
    next();
  } catch (e) {
    next(e);
  }
};
/**
 * Register a new user and authenticate the user
 *
 * @param  {Object} req Request
 * @param  {Object} res Result
 * @return {User}   User model
 */
export const create = [
  checkBody('password').isLength({ min: 8, max: 72 }).matches(HAS_SPECIAL_CHARACTER_PATTERN, 'g'),
  checkBody('email').isEmail(),
  checkBody('name').isString().not().isEmpty(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        password,
        email,
        name,
        socialId,
        provider
      } = req.data || req.body;

      const user = await User.create({
        password,
        email,
        name,
        verified: false,
        socialId: socialId && provider ? socialId : undefined,
        provider: socialId && provider ? provider : undefined,
        audienceQa: true,
        feedbackUpvotingEnabled: true
      });
      req.data = req.data || {};
      req.data.accountName = null;
      req.data.userId = user.id;
      req.data.email = user.email;
      req.data.newUser = true;
      req.user = user;
      await track({
        event_type: 'signup',
        user_id: email,
        event_properties: {
          userId: user.id,
          name,
        },
      });
      next();
    } catch (err) {
      if (err instanceof UniqueConstraintError) {
        let message = '';
        const fieldName = (err.errors[0] || { path: '' }).path;
        if (['email', 'accountName', 'phoneNumber'].includes(fieldName)) {
          const processFieldName = (str = '') =>
            str
              .replace(/([a-z0-9])([A-Z])/g, '$1 $2') // this regex split camel case text: phoneNumber -> phone Number
              .toLowerCase();
          message = `User with the specified ${processFieldName(fieldName)} exists`;
        }
        next(
          new BallotError({
            id: 'CREATE_USER_EXISTS',
            message,
            statusCode: 409,
          }),
        );
      } else {
        const errorMessage = err && err.message ? err.message : (typeof err === 'string' ? err : 'Failed to create user');
        next(
          new BallotError({
            id: 'CREATE_USER',
            message: errorMessage,
            statusCode: 500,
          }),
        );
      }
    }
  },
];
export const sendVerificationEmail = async (req, res, next) => {
  try {
    const { email, name } = req.body;
    const token = generateUserToken(email, name);
    const link = `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}api/v1/registration/verify?token=${token}`;
    const body = `Hello ${name},<br/>You have created an account on Engage.<br/>Please click <a href="${link}">here</a> to verify your account. <br/><br/>Thank you, <br/>Digital Joy Team`;
    sendEmail({
      subject: `Verify your account on Engage`,
      body,
      email,
    });
    return res.json({ status: 'success' });
  } catch (err) {
    throw new BallotError({
      id: 'SEND_VERIFICATION_EMAIL',
      message: err,
      statusCode: 500,
    });
  }
};

/**
 * Send verification reminder email to a single unverified user.
 * Body: { email, name } — name is optional (falls back to stored user name).
 */
export const sendVerificationReminderEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new BallotError({
        message: 'Email is required',
        id: 'SEND_VERIFICATION_REMINDER_EMAIL_MISSING_PARAMS',
        statusCode: 400,
      });
    }

    const user = await User.findOne({ where: { email } });
    const result = await sendReminderForUser(user);

    if (result === 'skipped_verified') {
      return res.json({
        status: 'success',
        message: 'User already verified, reminder not sent',
      });
    }
    if (result === 'skipped_already_sent') {
      return res.json({
        status: 'success',
        message: 'Reminder already sent, skipping',
      });
    }

    return res.json({ status: 'success' });
  } catch (err) {
    next(
      err instanceof BallotError
        ? err
        : new BallotError({
            id: 'SEND_VERIFICATION_REMINDER_EMAIL',
            message: err,
            statusCode: 500,
          }),
    );
  }
};

/**
 * Cron job: send 5-day verification reminders to eligible unverified users.
 * Auth: header `token` must match CRON_AUTH_TOKEN_HASH (sha256), same as poll reports.
 */
export const runVerificationReminders = async (req, res, next) => {
  try {
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 200, 1),
      1000,
    );
    const summary = await runVerificationReminderJob({ limit });
    return res.json({ status: 'success', ...summary });
  } catch (err) {
    next(
      new BallotError({
        id: 'RUN_VERIFICATION_REMINDERS',
        message: err,
        statusCode: 500,
      }),
    );
  }
};

export const isCronAuthTokenValid = (req, res, next) => {
  const raw = req.get('token');
  if (!raw || !process.env.CRON_AUTH_TOKEN_HASH) {
    return res.sendStatus(401);
  }
  const token = hash.sha256().update(raw).digest('hex');
  if (token === process.env.CRON_AUTH_TOKEN_HASH) {
    return next();
  }
  return res.sendStatus(401);
};

const generateUserToken = (email, name) => {
  try {
    const token = jwt.sign(
      {
        email,
        name,
      },
      'secret',
    );
    return token;
  } catch (e) {
    console.log(e);
    console.error('Failed to generate token - ', email);
    return null;
  }
};
export const verifyUser = async (req, res, next) => {
  try {
    const {
      query: { token },
    } = req;
    const decoded = jwt.verify(token, 'secret');
    const user = await User.findOne({ where: { email: decoded.email } });
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'USER_NOT_FOUND',
        statusCode: 404,
      });
    } else {
      await User.update({ verified: true }, { where: { email: decoded.email } });
      const verifyURL =
        (`${process.env.NODE_ENV}` === 'local'
          ? `${process.env.FRONTEND_ORIGIN}`
          : `${process.env.SERVER_ORIGIN}/`) + 'auth/verifySuccess';
      return res.redirect(verifyURL);
    }
  } catch (err) {
    next(err);
  }
};
export const setEventCode = async (req, res, next) => {
  try {
    const {
      data: { userId },
    } = req;
    await userEventCode.assignNew({
      userId,
    });
    next();
  } catch (e) {
    next(e);
  }
};

/**
 * Verify user when registered via social login
 * Social login providers (Google, Facebook, Microsoft) already verify identity,
 * so we can mark the user as verified immediately
 * @param {Object} req Request
 * @param {Object} res Response
 * @param {Function} next Next middleware
 */
export const verifySocialLoginUser = async (req, res, next) => {
  try {
    const { userId } = req.data;
    if (!userId) {
      return next();
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return next();
    }

    // Check if this is a social login registration
    // We check both the user record and req.data to be safe
    const hasSocialId = user.socialId || req.data.socialId;
    const hasProvider = user.provider || req.data.provider;
    const isSocialProvider = hasProvider && ['google', 'facebook', 'microsoft'].includes(hasProvider.toLowerCase());

    // If user has socialId and provider from a supported OAuth provider,
    // mark them as verified since OAuth providers already verify identity
    if (hasSocialId && isSocialProvider && !user.verified) {
      await User.update(
        { verified: true },
        { where: { id: userId } }
      );
      // Update the user object in the request to reflect the change
      user.verified = true;
      req.user = user;
    }

    next();
  } catch (err) {
    // Don't block the flow if verification fails
    console.error('Error verifying social login user:', err);
    next();
  }
};
export const getUserTour = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId },
      },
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
export const saveUserTour = [
  checkBody('tour').isString().not().isEmpty().isLength({ max: 400 }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: { tour },
        data: {
          user: { id: userId },
        },
      } = req;
      const expectedProps = Object.keys(Tour.get());
      console.log('expectedProps', expectedProps);
      const tourData = {};
      try {
        const rawData = JSON.parse(tour);
        if (typeof rawData !== 'object') {
          throw new Error('invalid type');
        }
        expectedProps.forEach(function (prop) {
          if (rawData.hasOwnProperty(prop)) {
            tourData[prop] = rawData[prop];
          }
        });
      } catch (e) {
        throw new BallotError({
          message: e,
          id: 'USER_SAVE_TOUR_CORRUPT',
          statusCode: 400,
        });
      }
      await userTourLib.saveUserTour(userId, JSON.stringify(tourData));
      res.sendStatus(200);
    } catch (e) {
      next(e);
    }
  },
];
export const getUserTemplates = async (req, res, next) => {
  try {
    const {
      query: { type },
      data: {
        user: { id: userId },
      },
    } = req;
    const userTemplates = await UserTemplate.findAll({
      where: {
        userId,
      },
      attributes: ['id', 'templateId'],
      include: [{
        model: UserTemplateProperties,
        attributes: ['key', 'value'],
      }],
    });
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
      active: true
    };
    if (type && pollTypeToTemplateType[type]) {
      if (pollTypeToTemplateType[type].type) {
        templateCriteria.type = pollTypeToTemplateType[type].type;
      }
      if (pollTypeToTemplateType[type].class) {
        templateCriteria.class = pollTypeToTemplateType[type].class;
      }
    }
    templateCriteria.templateId = {
      [Op.in]: userTemplates.map(({ templateId }) => templateId),
    };
    const templatesData = await Template.findAll({
      where: templateCriteria,
    });
    if (!templatesData || !templatesData.length) {
      throw new BallotError({
        message: 'template data not found',
        id: 'USERS_GET_TEMPLATES_NOT_FOUND',
        statusCode: 404,
      });
    }
    let count = 0;
    for (const templateData of templatesData) {
      const asset = templateData.assetId
        ? await Asset.findOne({ where: { id: templateData.assetId } })
        : null;
      templateData.dataValues.image = asset ? asset.uri : null;
      if (count === templatesData.length - 1) {
        break;
      }
      count++;
    }

    const templateIdsWithProperties = new Set(TEMPLATE_IDS_WITH_USER_PROPERTIES);
    for (const templateData of templatesData) {
      if (templateData.isBranded === true && templateData.active === true) {
        templateIdsWithProperties.add(Number(templateData.templateId));
      }
    }

    const templatePropertiesByTemplateId = {};
    for (const templateId of templateIdsWithProperties) {
      const userTemplate = userTemplates.find((ut) => Number(ut.templateId) === Number(templateId));
      const properties = {};
      if (userTemplate && userTemplate.user_template_properties) {
        for (const property of userTemplate.user_template_properties) {
          properties[property.key] = property.value;
        }
      }
      // BAL-5702 AC1: read-time fallback. A user_templates row for a templateId
      // present in TEMPLATE_DEFAULTS may have zero (or partial) properties rows
      // (e.g. the NextGen/82 creation-path gap). Fill only the keys the user hasn't
      // already customised — persisted values ALWAYS win over defaults.
      const templateDefaults = getTemplateDefaults(templateId);
      if (templateDefaults) {
        for (const [key, value] of Object.entries(templateDefaults)) {
          if (properties[key] === undefined) {
            properties[key] = value;
          }
        }
      }
      templatePropertiesByTemplateId[templateId] = properties;
    }

    const templatesPayload = templatesData.map((templateData) => {
      const row = templateData.toJSON ? templateData.toJSON() : { ...templateData };
      row.image = templateData.dataValues.image;
      const tid = Number(row.templateId);
      if (templateIdsWithProperties.has(tid)) {
        row.userTemplateProperties = templatePropertiesByTemplateId[tid] || {};
      }
      return row;
    });

    res.json({
      templates: templatesPayload
    });
  } catch (e) {
    next(e);
  }
};
export const getUserWidgetBackgrounds = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId, groups },
      },
    } = req;
    const excludedBackgroundLabels = ['American Flag Light', 'Big Game', 'White House'];
    const backgrounds = [];
    const getGroupIds = (groups) => {
      const groupIds = [];
      for (let i = 0; i < groups.length; ++i) {
        groupIds.push(groups[i].groupId);
      }
      return groupIds;
    };
    const appendBackgrounds = (newbackgrounds = [], owner) =>
      newbackgrounds
        .filter(
          (background) =>
            !excludedBackgroundLabels.some((label) => label.includes(background.label)),
        )
        .forEach((background) => {
          background.owner = owner;
          backgrounds.push(background);
        });
    appendBackgrounds(await assetLib.getUserBackgrounds(userId), 'user');
    const groupBackgrounds = await assetLib.getGroupBackgrounds(getGroupIds(groups));
    appendBackgrounds(groupBackgrounds, 'group');
    if (!groupBackgrounds || !groupBackgrounds.length) {
      appendBackgrounds(await assetLib.getPublicBackgrounds(), 'public');
    }
    res.json(backgrounds);
  } catch (e) {
    next(e);
  }
};
//TODO: IMPLEMENT TRY/CATCH NEXT(E) PATTERN
export const findUserByEmail = (req, res, next) => {
  if (!req.body.email) {
    res.status(404).json({ error: 'User not found', code: 'EMPTY_EMAIL' });
    return;
  }
  return User.findOne({ where: { email: req.body.email } }).then((user) => {
    if (!user) {
      res.status(404).json({ error: 'User not found', code: 'NO_USER' });
      return;
    }
    req.user = user;
    next();
  });
};
//TODO: IMPLEMENT TRY/CATCH NEXT(E) PATTERN
export const updateUserPasswordById = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || !req.userId) {
      return next(new BadRequestError({ error: 'missing data' }));
    }
    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 72 ||
      !hasSpecialCharacter(password)
    ) {
      return res.status(400).json({
        error: INVALID_PASSWORD_ERROR_MESSAGE,
        code: 'INVALID_PASSWORD',
      });
    }
    await User.update(
      { password },
      {
        individualHooks: true,
        where: {
          id: req.userId,
        },
      },
    );
    next();
  } catch (err) {
    err.status = 500;
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, password } = req.body;
    const { data: { user } } = req;

    if (!currentPassword || !password) {
      return res.status(400).json({
        error: 'Current password and new password are required',
        code: 'MISSING_PASSWORD',
      });
    }

    if (typeof currentPassword !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        error: 'Passwords must be strings',
        code: 'INVALID_PASSWORD_TYPE',
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.verifyPassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        error: 'Current password is incorrect',
        code: 'INVALID_CURRENT_PASSWORD',
      });
    }

    // Validate new password format
    if (
      password.length < 8 ||
      password.length > 72 ||
      !hasSpecialCharacter(password)
    ) {
      return res.status(400).json({
        error: INVALID_PASSWORD_ERROR_MESSAGE,
        code: 'INVALID_PASSWORD',
      });
    }

    // Verify new password is different from current password
    const isSamePassword = await user.verifyPassword(password);
    if (isSamePassword) {
      return res.status(400).json({
        error: 'New password must be different from current password',
        code: 'SAME_PASSWORD',
      });
    }

    // Update password
    await User.update(
      { password },
      {
        individualHooks: true,
        where: {
          id: user.id,
        },
      },
    );

    res.json({
      success: true,
      message: 'Password has been successfully updated',
    });
  } catch (err) {
    err.status = err.status || 500;
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const { data: { user } } = req;
    if (!user) {
      throw new BallotError({
        message: 'User not found in request',
        id: 'USER_NOT_FOUND_IN_REQUEST',
        statusCode: 400,
      });
    }

    const { name, avatar } = req.body;
    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        return res.status(400).json({
          error: 'Name must be at least 2 characters long',
          code: 'INVALID_NAME',
        });
      }
      updateData.name = name.trim();
    }

    if (avatar !== undefined) {
      if (typeof avatar !== 'string') {
        return res.status(400).json({
          error: 'Avatar must be a string',
          code: 'INVALID_AVATAR',
        });
      }
      // Map avatar to profile_picture field in the database
      updateData.profile_picture = avatar;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'No valid fields to update',
        code: 'NO_FIELDS_TO_UPDATE',
      });
    }

    const userId = user.id || (user.get && user.get().id);
    if (!userId) {
      throw new BallotError({
        message: 'User ID not found',
        id: 'USER_ID_NOT_FOUND',
        statusCode: 400,
      });
    }

    await User.update(updateData, {
      where: {
        id: userId,
      },
    });

    const updatedUser = await userLib.getOne(userId);
    if (!updatedUser) {
      throw new BallotError({
        message: 'User not found after update',
        id: 'USER_NOT_FOUND_AFTER_UPDATE',
        statusCode: 404,
      });
    }

    res.json(userLib.toJSON(updatedUser.get()));
  } catch (err) {
    err.status = err.status || 500;
    next(err);
  }
};

//TODO: DEPRECATE ROUTE - CALL THE PLAN IN STEAD WITH THE isFree DECORATION
export const isFreeAccount = (req, res, next) => {
  try {
    const {
      data: { user },
    } = req;
    res.json({ freeUser: userLib.isFreeAccount(user) });
  } catch (e) {
    next(e);
  }
};
export const getUserSettings = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId },
      },
    } = req;
    res.json(await UserSettings.findOne({ where: { userId } }));
  } catch (e) {
    next(e);
  }
};
export const getUserTransactions = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId },
      },
    } = req;
    const customerId = await Customer.getExistingCustomerId(userId);
    if (!customerId) {
      throw new BallotError({
        message: 'customer id not found',
        id: 'USER_GET_TRANSACTIONS_CUSTOMER_ID',
        statusCode: 400,
      });
    }
    const payments = await stripePaymentProviderLib.getPaymentIntentsList(customerId);
    payments.data.forEach((payment) => {
      payment.card = (payment.payment_method_details || {}).card;
    });
    res.json(payments);
  } catch (e) {
    next(e);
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
  let updateUser = await User.update({ email }, { where: { userId } });
  if (!updateUser) return res.json(updateUser);
  const updatedUser = await User.findByPk(userId);
  res.json({
    Attributes: updatedUser.get({ plain: true }),
  });
};
export const isUserDeletionAuthTokenValid = (req, res, next) => {
  const token = hash.sha256().update(req.get('token')).digest('hex');
  if (token === process.env.CRON_AUTH_TOKEN_HASH) {
    return next();
  }
  res.status(401).end();
};
export const getUserFeatures = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId },
      },
    } = req;
    const features = await FeaturesController.getUserFeatures(userId);
    res.json(features);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};
export const getFeatures = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId },
      },
    } = req;
    req.data.features = await featureLib.getFeaturesByUserId(userId);
    next();
  } catch (error) {
    error.status = 400;
    next(error);
  }
};
export const setProperty = [
  checkBody('propertyName').isIn(SET_PROPERTY_ALLOWED_KEYS),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: { propertyName, key, value },
        user: { id: userId },
      } = req;
      await FeaturesController.setProperty({
        propertyName,
        key,
        value,
        userId,
        allowedProperties: SET_PROPERTY_ALLOWED_KEYS,
      });
      clients.broadcast('/user', req.user.accountName, 'feedback', {
        delta: true,
        set: [
          {
            action: 'featureChange',
            propertyName,
            key,
            value,
          },
        ],
      });
      res.sendStatus(200);
    } catch (e) {
      next(e);
    }
  },
];
export const getStayTunedBackgrounds = async (req, res, next) => {
  try {
    const {
      user: { id: userId },
    } = req;
    res.json(
      await assetLib.getUserImagesByType({
        userId,
        type: 'stay-tuned',
      }),
    );
  } catch (err) {
    err.status = 500;
    next(err);
  }
};
export const getUserHeaderImages = async (req, res, next) => {
  try {
    const {
      user: { id: userId },
    } = req;
    res.json(
      await assetLib.getUserImagesByType({
        userId,
        type: 'headerImage',
      }),
    );
  } catch (err) {
    next(err);
  }
};
export const getPlan = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId },
      },
    } = req;
    req.data.plan = await planLib.getByUserId(userId);
    next();
  } catch (e) {
    next(e);
  }
};
export const deleteUserPhoneNumbers = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          id: userId,
          user_setting: { phoneSID, messagingSid },
        },
      },
    } = req;
    if (!phoneSID) return next();
    await userController.updatePhoneNumber({
      newPhoneNumber: null,
      newFullPhoneNumber: null,
      newCountryCode: null,
      newPhoneSID: null,
      userId,
    });
    await twilioController.deleteUserPhoneNumbers({ messagingSid, phoneSID });
    next();
  } catch (err) {
    next(err);
  }
};
export const checkPlanMedium = (req, res, next) => {
  try {
    const {
      data: {
        plan: { plan_medium_config: planMedium },
      },
    } = req;
    if (!planMedium.sms) {
      // @todo check whether this is the new plan
      res.sendStatus(200);
    }
    next();
  } catch (e) {
    next(e);
  }
};
export const saveUserInfo = async (req, res, next) => {
  try {
    const { userId } = req.data;
    await userInfoDDBLib.add({
      ...req.data,
      planActivatingDate: new Date().toISOString(),
      planLengthName: 'month',
    });
    next();
  } catch (e) {
    next(e);
  }
};
export const attachToRequest = async (req, res, next, userId) => {
  try {
    const {
      user: { id: authUserId },
    } = req;
    req.data = req.data || {};
    req.data.user = await userLib.getOne(userId === 'me' ? authUserId : userId);
    if (!req.data.user) {
      throw new BallotError({
        message: 'user not found',
        id: 'USER_NOT_FOUND',
        statusCode: 404,
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};
export const attachToRequestByAccountName = async (req, res, next, accountName) => {
  try {
    req.data = req.data || {};
    req.data.user = await userLib.getUserByAccountNameAsync(accountName);
    if (!req.data.user) {
      throw new BallotError({
        message: 'user not found',
        id: 'USER_NOT_FOUND',
        statusCode: 404,
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};
export const addInboundVoters = [
  checkBody('phoneNumbers').isArray().not().isEmpty(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        data: {
          user: { id: userId },
        },
        body: { phoneNumbers },
      } = req;
      await inboundVotersLib.batchAdd(userId, phoneNumbers);
      res.sendStatus(200);
    } catch (e) {
      next(e);
    }
  },
];
export const attachVoter = async (req, res, next) => {
  try {
    const {
      params: { phoneNumber },
      data: {
        user: { id: userId },
      },
    } = req;
    req.params.voterId = inboundVotersLib.getVoterId({ userId, phoneNumber });
    next();
  } catch (e) {
    return next(
      new BallotError({
        message: e,
        id: 'ATTACH_VOTER',
        statusCode: 400,
      }),
    );
  }
};
export const allowedToRemoveVoter = async (req, res, next) => {
  try {
    const {
      params: { voterId },
      data: {
        user: { id: userId },
      },
    } = req;
    await inboundVotersLib.checkOwner(userId, voterId);
    next();
  } catch (e) {
    return next(
      new BallotError({
        message: e,
        id: 'ALLOWED_TO_REMOVE_VOTER',
        statusCode: 400,
      }),
    );
  }
};
export const removeInboundVoter = async (req, res, next) => {
  try {
    const { voterId } = req.params;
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
export const removeGamificationData = async (req, res, next) => {
  try {
    res.sendStatus(200);
    const { accountName } = req.data.user;
    await gamificationLib.resetData(accountName);
  } catch (e) {
    next(e);
  }
};
export const resetVotesData = async (req, res, next) => {
  try {
    const { accountName } = req.data.user;
    await gamificationLib.resetData(accountName, true);
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};
export const remove = async (req, res, next) => {
  try {
    const {
      data: {
        user: { id: userId, email },
      },
    } = req;
    await track({
      event_type: 'remove_user',
      user_id: email,
      user_properties: {
        userId,
        deleted: true,
      },
    });
    res.sendStatus(200);
    await adminDeleteUserController.process(userId);
  } catch (e) {
    next(e);
  }
};
export const attachToObject = async (req, res, next) => {
  try {
    const { userId } = req.body;
    req.user = await userLib.getOne(userId);
    if (!req.user) {
      throw new BallotError({
        message: 'user not found',
        id: 'USER_NOT_FOUND',
        statusCode: 404,
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};
export const toJSON = (req, res) => {
  const {
    data: { user, users },
  } = req;
  if (user) {
    return res.json(userLib.toJSON(user.get()));
  }
  if (users) {
    return res.json(users.map((user) => userLib.toJSON(user.get())));
  }
  res.sendStatus(404);
};
