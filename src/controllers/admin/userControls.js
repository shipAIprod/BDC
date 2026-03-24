import { Op } from 'sequelize';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';
import UserEventCode from '../../controllers/user/eventCode';
import BallotError from '../../lib/errors/BallotError';
import FeaturesController from '../user/feature';
import * as userInfoLib from '../../lib/userInfo';
import * as planLib from '../../lib/plans';
import * as userTemplateLib from '../../lib/userTemplates';
import * as userSettingsLib from '../../lib/userSettings';
import * as userLib from '../../lib/users';
import UserPollResponses from '../../models/user_poll_responses';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';

export const findUserByEmail = async (email) => {
  const ERROR_ID = 'FIND_USER_BY_EMAIL';

  const userData = {
    user: null,
    userTemplates: null,
    templates: null,
    plans: [],
  };

  const user = await userLib.getByEmail(email);

  if (!user)
    throw new BallotError({
      id: ERROR_ID,
      message: 'User not found',
      statusCode: 404,
    });

  userData.user = user;

  const { id: userId, planId } = user;

  const userTemplates = await userTemplateLib.getUserTemplates(userId);

  if (!userTemplates)
    throw new BallotError({
      id: ERROR_ID,
      message: 'User templates not found',
      statusCode: 404,
    });

  userData.userTemplates = userTemplates;

  const templates = await userTemplateLib.getAll();

  if (!templates)
    throw new BallotError({
      id: ERROR_ID,
      message: 'Templates not found',
      statusCode: 404,
    });

  userData.templates = templates;

  const plans = await planLib.getPlans(true);
  userData.plans = plans;

  const userPlan = await planLib.getByPlanId(planId);
  userData.user.plan = userPlan;

  const planInfo = await planLib.getPlanInfo(userId);
  userData.user.plan.latest = planInfo;

  const features = await FeaturesController.getUserFeatures(+userId);
  userData.user.features = features;

  const responsesUsedCount = await UserPollResponses.sum('totalCount', {
    where: { userId: +userId },
  });
  userData.user.userPollResponsesCount = Number(responsesUsedCount) || 0;

  return userData;
};

export const updateEventCode = async (newEventCode, userId) => {
  const ERROR_ID = 'UPDATE_EVENT_CODE';
  const pattern = /^[a-zA-Z0-9]*$/;

  if (!pattern.test(newEventCode))
    throw new BallotError({
      id: ERROR_ID,
      message: 'Invalid event code',
      statusCode: 400,
    });

  const userCount = await User.count({
    where: {
      eventCode: newEventCode,
    },
  });

  if (userCount)
    throw new BallotError({
      id: ERROR_ID,
      message: 'Event code already taken',
      statusCode: 409,
    });

  await UserEventCode.assignNew({ userId, eventCode: newEventCode });
};

export const updateUserLogo = async (newLogo, userId) => {
  try {
    return await User.update(
      {
        logo: newLogo,
      },
      {
        where: {
          userId,
        },
      }
    );
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_USER_LOGO',
      message: err,
      statusCode: 500,
    });
  }
};

export const addTemplates = async (newTemplates, userId) => {
  try {
    const templates = newTemplates.map((templateId) => ({
      userId,
      templateId: +templateId,
    }));
    return await userTemplateLib.bulkCreate(templates);
  } catch (e) {
    throw new BallotError({ message: e, id: 'ADD_TEMPLATES', statusCode: 500 });
  }
};

export const deleteStripeCustumerId = async (userId) => {
  try {
    return await UserSettings.update(
      {
        stripeCustomerId: null,
      },
      {
        where: {
          userId,
        },
      }
    );
  } catch (err) {
    throw new BallotError({
      id: 'DELETE_STRIPE_CUSTOMER_ID',
      message: err,
      statusCode: 500,
    });
  }
};

export const updateResponses = async (newResponses, userId) => {
  try {
    await User.update(
      { planLimit: +newResponses },
      { where: { userId: +userId } }
    );
    const updatedUserInfo = await User.findOne({
      where: { userId: +userId },
      raw: true,
    });

    return {
      Attributes: updatedUserInfo,
    };
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_RESPONSES',
      message: err,
      statusCode: 500,
    });
  }
};

export const updatePhoneNumber = async ({
  newPhoneNumber,
  newFullPhoneNumber,
  newCountryCode,
  newPhoneSID,
  userId,
}) => {
  const ERROR_ID = 'UPDATE_PHONE_NUMBER';
  try {
    return await User.sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(userId, { transaction });
      if (!user) {
        throw new BallotError({
          id: ERROR_ID,
          message: 'User not found',
          statusCode: 404,
        });
      }
      const [userSettingsUpdated] = await UserSettings.update(
        { phoneSID: newPhoneSID },
        { where: { userId }, transaction }
      );
      if (userSettingsUpdated !== 1) {
        throw new BallotError({
          id: ERROR_ID,
          message: 'User settings not found',
          statusCode: 404,
        });
      }
      const [userUpdated] = await User.update(
        {
          phoneNumber: newFullPhoneNumber,
          countryCode: newCountryCode || null,
        },
        { where: { userId }, transaction }
      );
      if (userUpdated !== 1) {
        throw new BallotError({
          id: ERROR_ID,
          message: 'Phone number update failed',
          statusCode: 500,
        });
      }
      const smsPollIds = await Poll.findAll({
        where: { userId },
        attributes: ['id'],
        include: [{
          model: PollSettings,
          required: true,
          attributes: [],
          where: { smsEnabled: true },
        }],
        raw: true,
        transaction,
      });
      if (smsPollIds.length) {
        await Poll.update(
          { phoneNumber: newPhoneNumber },
          {
            where: {
              userId,
              id: { [Op.in]: smsPollIds.map(({ id }) => id) },
            },
            transaction,
          }
        );
      }
      const updatedUserInfo = await User.findOne({
        where: { userId: +userId },
        raw: true,
        transaction,
      });
      return { Attributes: updatedUserInfo };
    });
  } catch (err) {
    if (err instanceof BallotError) throw err;
    if (err && err.name === 'SequelizeUniqueConstraintError') {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Phone number already taken',
        statusCode: 409,
      });
    }
    throw new BallotError({
      id: ERROR_ID,
      message: err,
      statusCode: 500,
    });
  }
};

export const updateTimeZone = async (newTimeZone, userId) => {
  try {
    await userSettingsLib.updateByUserId({
      userId,
      data: {
        timeZone: newTimeZone,
      },
    });

    const updatedUserInfo = await User.findOne({
      where: { userId: +userId },
      raw: true,
    });

    return {
      Attributes: updatedUserInfo,
    };
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_TIME_ZONE',
      message: err,
      statusCode: 500,
    });
  }
};

export const updateEmail = async (newEmail, userId) => {
  const ERROR_ID = 'UPDATE_EMAIL';
  try {
    const userCount = await User.count({ where: { email: newEmail } });

    if (userCount)
      throw new BallotError({
        id: ERROR_ID,
        message: 'Email is already taken',
        statusCode: 409,
      });

    await User.update({ email: newEmail }, { where: { userId } });

    const updatedUserInfo = await User.findOne({
      where: { userId: +userId },
      raw: true,
    });

    return {
      Attributes: updatedUserInfo,
    };
  } catch (err) {
    if (err instanceof BallotError) throw err;

    throw new BallotError({
      id: ERROR_ID,
      message: err,
      statusCode: 500,
    });
  }
};

export const updatePlan = async (planId, userId) => {
  try {
    const plan = await planLib.getPlanById(planId);

    await planLib.updatePlan(planId, userId);

    const responses = (plan.length === 'year' ? 12 : 1) * +plan.responses;
    await userSettingsLib.updateActivatingDate(userId, plan.length, true);
    await userSettingsLib.resetDeactivatingDate(userId);
    await userInfoLib.update({ userId, planId: plan.id, isChatExpired: false, planLengthName: plan.length });

    return await updateResponses(responses, userId);
  } catch (err) {
    if (err instanceof BallotError) throw err;

    throw new BallotError({
      id: 'UPDATE_PLAN',
      message: err,
      statusCode: 500,
    });
  }
};
