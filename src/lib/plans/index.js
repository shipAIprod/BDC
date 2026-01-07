import { Op } from 'sequelize';
import { get } from 'lodash';
import BallotError from '../errors/BallotError';
import User from '../../models/user';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier';
import PlanMediumConfig from '../../models/plan_medium_config';
import PlanLimit from '../../models/plan_limit';
import Limit from '../../models/limit';
import PlanFeature from '../../models/plan_feature';
import Feature from '../../models/feature';
import PlanLocation from '../../models/plan_location';
import PlanUserStatus from '../../models/plan_user_status';
import PlanLength from '../../models/plan_length';
import PlanLimits from '../../models/plan_limit';
import Subscription from '../../controllers/payment/subscription';
import * as responseLimitLib from '../responseLimit';
import userEventCode from '../../controllers/user/eventCode';
import * as emailLib from '../email';
import * as pollLib from '../../lib/poll';
import * as userLib from '../users';
import * as userSettingsLib from '../userSettings';
import * as userInfoLib from '../../lib/userInfo';
import gamify from '../../controllers/gamification';
import * as onboardingController from '../../controllers/onboarding';
import * as onboardingLib from '../onboarding';

const planResponseLimitId = 1;
const planParticipantLimitId = 2;

const DEFAULT_SCOPE = Object.freeze([PlanTier, PlanMediumConfig]);
const DDBThroughput = {
  local: 1,
  staging: 7,
  prod: 30,
};

export const ENTERPRISE_PLAN_ID = 12;
export const WEB_ONLY_PLAN_ID = 8;

// Free plan IDs (hardcoded)
const FREE_PLAN_IDS = [1, 8]; // 1 = Free tier, 8 = Web only

/**
 * Check if a plan ID is considered a free plan
 * @param {number} planId - The plan ID to check
 * @returns {boolean} - True if the plan is free
 */
export const isFreePlan = async (planId) => {
  // Check hardcoded free plans first
  if (FREE_PLAN_IDS.includes(planId)) {
    return true;
  }

  // Check if it's a ChatFree or ChatFreeExpired plan
  try {
    const plan = await Plan.findOne({
      include: [{
        model: PlanTier,
        where: {
          name: ['ChatFree', 'ChatFreeExpired']
        }
      }],
      where: { id: planId }
    });

    return !!plan;
  } catch (err) {
    // If we can't determine, assume it's paid for safety
    return false;
  }
};

export const isFree = (plan) => plan.price === 0 || plan.recurringPrice === 0;

export const isChatExpired = (user) =>
  get(user, 'plan.plan_tier.name') === 'ChatFreeExpired';

export const isEnterprise = (id) => id === ENTERPRISE_PLAN_ID;

export const isWebOnly = ({ web, sms, twitter }) => web && !sms && !twitter;

export const getChatFreeExpiredPlan = async () =>
  Plan.findOne({
    include: [
      {
        model: PlanTier,
        where: {
          name: 'ChatFreeExpired',
        },
      },
    ],
  });

const filterOutSpecialPlans = (planList, keepEnterprise = false) =>
  planList.filter(
    (plan) =>
      !['Web Only', keepEnterprise ? '' : 'enterprise', 'noPlan'].includes(
        plan.name
      )
  );

const normalizePlanInfo = (plansInfo) =>
  plansInfo.map((plan) => {
    if (plan) {
      plan = plan.dataValues;
      Object.assign(plan, {
        name: plan.plan_tier.name,
        displayName: plan.plan_tier.displayName,
        location: plan.plan_location.name,
        userStatus: plan.plan_user_status.name,
        length: plan.plan_length.name,
        responses: (
          (plan.plan_limits || []).find(
            ({ limitId }) => limitId === planResponseLimitId
          ) || {}
        ).value,
        participants: (
          (plan.plan_limits || []).find(
            ({ limitId }) => limitId === planParticipantLimitId
          ) || {}
        ).value,
      });
      plan.features = [];
      for (const i in plan.plan_tier.plan_features) {
        const featureInfo = plan.plan_tier.plan_features[i];
        plan.features.push({
          name: featureInfo.feature.name,
          displayName: featureInfo.feature.displayName,
          description: featureInfo.feature.description,
          isEnabled: featureInfo.isEnabled,
          extra: featureInfo.feature.extra,
        });
      }
      delete plan.plan_tier;
      delete plan.plan_location;
      delete plan.plan_user_status;
      delete plan.plan_length;
      delete plan.plan_limits;
    }
    return plan;
  });

export const getByUserId = async (userId) => {
  try {
    return await Plan.findOne({
      include: DEFAULT_SCOPE.concat([
        {
          model: User,
          where: {
            id: userId,
          },
        },
        PlanLength,
      ]),
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'PLANS_GET_BY_USER_ID',
      statusCode: 500,
    });
  }
};

export const getByPlanId = async (planId) => {
  try {
    const planInfo = await Plan.findOne({
      where: {
        id: +planId,
      },
      include: [
        {
          model: PlanLimit,
          include: Limit,
        },
        {
          model: PlanTier,
          include: [
            {
              model: PlanFeature,
              include: Feature,
            },
          ],
        },
        PlanLocation,
        PlanUserStatus,
        PlanLength,
        PlanMediumConfig,
      ],
    });
    const [normalizedPlan] = normalizePlanInfo([planInfo]);
    return normalizedPlan;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'PLANS_GET_BY_PLAN_ID',
      statusCode: 500,
    });
  }
};

export const getPlanInfo = async (userId) => {
  try {
    const userInfo = await User.findOne({
      where: {
        userId: +userId,
      },
      attributes: ['planLimit'],
    });

    return {
      planLimit: userInfo.planLimit,
    };
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_PLAN_INFO',
      statusCode: 500,
    });
  }
};

export const getPlans = async (keepEnterprise = false) => {
  try {
    const planList = await Plan.findAll({
      include: [
        { model: PlanLimit, include: Limit },
        {
          model: PlanTier,
          include: [
            {
              model: PlanFeature,
              include: Feature,
            },
          ],
        },
        PlanLocation,
        PlanUserStatus,
        PlanLength,
        PlanMediumConfig,
      ],
      order: [['price', 'ASC']],
    });
    return filterOutSpecialPlans(normalizePlanInfo(planList), keepEnterprise);
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_PLANS',
      statusCode: 500,
    });
  }
};

export const getPlanById = async (planId) => {
  try {
    if (!planId) {
      throw new Error('planId is not defined');
    }
    const plan = await Plan.findOne({
      where: {
        id: planId,
      },
      include: [
        {
          model: PlanLimit,
          include: Limit,
        },
        {
          model: PlanTier,
          include: [
            {
              model: PlanFeature,
              include: Feature,
            },
          ],
        },
        PlanLocation,
        PlanUserStatus,
        PlanLength,
      ],
    });
    return normalizePlanInfo([plan])[0];
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_PLAN_BY_ID',
      statusCode: 500,
    });
  }
};

export const onPlanUpgrade = async (user, plan) => {
  try {
    console.log('On plan upgrade');
    await userLib.updatePlanId(user.id, plan.id);
    console.log('Updated plan id');
    await updateLimitAndSendPlanChangedEmail({ user, plan });
    console.log('Updated limit and sent plan changed email');
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'ON_PLAN_UPGRADE',
    });
  }
};

export const assignWebOnlyPlan = async (userId) => {
  try {
    return await User.update(
      {
        planId: WEB_ONLY_PLAN_ID,
      },
      {
        where: {
          userId,
        },
      }
    );
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'ASSIGN_WEB_ONLY_PLAN',
      statusCode: 500,
    });
  }
};

export const updatePlan = async (planId, userId) => {
  try {
    // Determine if the new plan is free
    const isFree = await isFreePlan(planId);

    // Only update isPaidUser if the new plan is paid (set to true)
    // If the new plan is free, we don't change isPaidUser to preserve
    // the "ever been paid" status
    const updateData = { planId };
    if (!isFree) {
      updateData.isPaidUser = true;
    }

    return User.update(updateData, {
      where: {
        userId,
      },
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_PLAN_BY_USER_ID',
      statusCode: 500,
    });
  }
};

const updatePlanResponses = async ({ planId, responses }) =>
  await PlanLimit.update(
    {
      value: responses,
    },
    {
      where: {
        planId,
        limitId: planResponseLimitId,
      },
    }
  ).then(
    async (status) =>
      !status[0] &&
      (await createPlanLimit({
        planId,
        limitId: planResponseLimitId,
        value: responses,
      }))
  );

const updatePlanParticipants = async ({ planId, participants }) =>
  await PlanLimit.update(
    {
      value: participants,
    },
    {
      where: {
        planId,
        limitId: planParticipantLimitId,
      },
    }
  ).then(
    async (status) =>
      !status[0] &&
      (await createPlanLimit({
        planId,
        limitId: planParticipantLimitId,
        value: participants,
      }))
  );

export const updatePlanData = ({
  planId,
  externalId,
  price,
  recurringPrice,
  responses,
  participants,
  sku,
  needToContact,
}) => {
  const params = {
    externalId,
  };
  const updates = [];
  params.price = price || null;
  if (recurringPrice) {
    params.recurringPrice = recurringPrice;
  }
  params.needToContact = needToContact === 1;
  if (sku) {
    params.SKU = sku;
  }
  updates.push(
    Plan.update(params, {
      where: {
        id: planId,
      },
    })
  );
  responses && updates.push(updatePlanResponses({ planId, responses }));
  participants &&
    updates.push(updatePlanParticipants({ planId, participants }));
  return Promise.all(updates);
};

export const getPlanLimit = async (planId) => {
  try {
    const planLimit = await PlanLimits.findOne({
      where: {
        planId,
      },
      attributes: ['value'],
      raw: true,
    });
    return (planLimit || {}).value || 0;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_PLAN_LIMIT',
      status: 500,
    });
  }
};

const processTextReplyUpdates = async (polls) => {
  const maxRequests = DDBThroughput[process.env.NODE_ENV];
  let numRequests = 0;
  while (numRequests < maxRequests && polls.length) {
    const poll = polls.shift();
    await pollLib.update.updateTextReply({
      pollId: poll.id,
      textReply: poll.poll_setting.textReply,
    });
    numRequests++;
  }
  polls.length &&
    setTimeout(async () => {
      await processTextReplyUpdates(polls);
    }, 1000);
};

export const updatePollTextReplies = async (userId) => {
  let polls = await pollLib.get.minimalPollList(userId);
  polls = pollLib.get.filterPollsByTextReply(polls, {
    filter: '. Powered by Digital Joy',
    replace: '',
  });
  await processTextReplyUpdates(polls);
};

export const switchToFreePlan = async (user, plan) => {
  if (user.planId === plan.id) {
    return;
  }

  await userLib.updatePlanId(user.id, plan.id);
  await updateLimitAndSendPlanChangedEmail({ user, plan });
  await gamify.setCanGamify(user.id, false);
};

export const updateLimitAndSendPlanChangedEmail = async ({ user, plan }) => {
  console.log('Updating limit and sending plan changed email');
  await Subscription.cancel(user.user_setting.stripeSubscriptionId);

  if (plan.id > 2 && plan.id !== 8) {
    await updatePollTextReplies(user.id);
  }
  plan.recurring = true; // TODO: CHECK WHY I NEED TO DO THIS EX: src/api/stripe/invoice.js line 18
  await userSettingsLib.resetDeactivatingDate(user.id);
  if (!plan.recurring) {
    await userSettingsLib.updateActivatingDate(user.id, plan.length);
    // TODO: here?
    if (plan.length === 'year') {
      plan.responses *= 12;
    }
    if (plan.previousPlan.name === 'Free') {
      plan.responses -= plan.previousPlan.responses;
      plan.clearUsedResponses = true;
    }
    await responseLimitLib.updateLimit({ plan, userId: user.id });
  }

  const chatCallsEnabled = !isFree(plan);
  console.log('Updating user info for changed plan');
  console.log('plan.length:', plan.length);
  console.log(
    'user.user_setting.planActivatingDate:',
    user.user_setting.activatingDate
  );
  const activatingDate = user.user_setting.activatingDate
    ? new Date(user.user_setting.activatingDate).toISOString()
    : new Date().toISOString();
  console.log('activatingDate:', activatingDate);
  await userInfoLib.update({
    userId: user.id,
    planId: plan.id,
    isChatExpired: false,
    chatAudioEnabled: chatCallsEnabled,
    chatVideoEnabled: chatCallsEnabled,
    planLengthName: plan.length,
    planActivatingDate: activatingDate,
  });

  if (plan.previousPlan.name === 'Web Only') {
    await userEventCode.assignNew({
      userId: user.id,
    });
  }

  // Get plan data and onboarding data for detailed email format
  try {
    // Get plan data for email (start date and expiry date)
    const emailData = await onboardingLib.getPlanDataForEmail(plan, user.user_setting);

    // Get onboarding data if available
    let onboardingData = null;
    try {
      onboardingData = await onboardingController.get(user.id);
    } catch (err) {
      // Onboarding data is optional, continue without it
      console.error('Failed to get onboarding data for plan update email:', err);
    }

    // Send detailed plan change email
    await emailLib.sendPlanChangeEmail({
      subject: 'Digital Joy Engage – User Updated Plan',
      user,
      plan,
      previousPlan: plan.previousPlan,
      planStartDate: emailData.planStartDate,
      planExpiryDate: emailData.planExpiryDate,
      onboardingData: onboardingData || null,
    });
  } catch (err) {
    // Fallback to simple format if detailed format fails
    console.error('Failed to send detailed plan change email, using simple format:', err);
    await emailLib.sendPlanChangeEmail({
      subject: 'User changed plan',
      user,
      plan,
    });
  }
};

export const getPlansByCharacteristics = async ({
  location,
  userStatus,
  length,
  responses,
  mediums,
}) =>
  filterOutSpecialPlans(
    normalizePlanInfo(
      await Plan.findAll({
        where: {
          externalId: {
            [Op.ne]: null,
          },
          deprecated: false,
        },
        include: [
          {
            model: PlanLimit,
            where: !responses
              ? {
                  limitId: {
                    [Op.ne]: null,
                  },
                }
              : {
                  limitId: planResponseLimitId,
                  value: {
                    [Op.gte]: responses,
                  },
                },
            include: Limit,
          },
          {
            model: PlanTier,
            include: [
              {
                model: PlanFeature,
                include: Feature,
              },
            ],
          },
          {
            model: PlanLocation,
            where: {
              name: location,
            },
          },
          {
            model: PlanUserStatus,
            where: {
              name: userStatus,
            },
          },
          {
            model: PlanLength,
            where: {
              name: !length
                ? {
                    [Op.ne]: null,
                  }
                : length,
            },
          },
          {
            model: PlanMediumConfig,
            where: {
              web: mediums.includes('web'),
              sms: mediums.includes('sms'),
              twitter: mediums.includes('twitter'),
              chat: mediums.includes('chat'),
            },
          },
        ],
        order: [['price', 'ASC']],
      })
    )
  );

export const getPlanByCharacteristics = async ({
  tierId,
  locationId,
  userStatusId,
  lengthId,
  mediumId,
}) => {
  try {
    return normalizePlanInfo([
      await Plan.findOne({
        include: [
          {
            model: PlanLimit,
            include: Limit,
          },
          {
            model: PlanTier,
            where: {
              id: tierId,
            },
            include: [
              {
                model: PlanFeature,
                include: Feature,
              },
            ],
          },
          {
            model: PlanLocation,
            where: {
              id: locationId,
            },
          },
          {
            model: PlanUserStatus,
            where: {
              id: userStatusId,
            },
          },
          {
            model: PlanLength,
            where: {
              id: lengthId,
            },
          },
          {
            model: PlanMediumConfig,
            where: {
              id: mediumId,
            },
          },
        ],
      }),
    ])[0];
  } catch (err) {
    throw new BallotError({ id: 'GET_PLAN_BY_CHARACTERISTICS', message: err });
  }
};

export const createPlanLimit = async ({ planId, value, limitId }) => {
  try {
    return await PlanLimit.build({ planId, limitId, value }).save();
  } catch (err) {
    throw new BallotError({ id: 'CREATE_PLAN_LIMIT', message: err });
  }
};

const createPlan = ({
  externalId,
  price,
  recurringPrice,
  tierId,
  locationId,
  userStatusId,
  lengthId,
  mediumId,
  sku,
  needToContact,
}) =>
  Plan.build({
    externalId,
    price,
    recurringPrice,
    tierId,
    locationId,
    userStatusId,
    lengthId,
    mediumId,
    SKU: sku,
    needToContact,
  }).save();

export const setupNewPlan = async ({
  externalId,
  price,
  recurringPrice,
  tierId,
  locationId,
  userStatusId,
  lengthId,
  responses,
  participants,
  mediumId,
  sku,
  needToContact,
}) => {
  price = price || null;
  const plan = await createPlan({
    externalId,
    price,
    recurringPrice,
    tierId,
    locationId,
    userStatusId,
    lengthId,
    mediumId,
    sku,
    needToContact,
  });

  if (plan) {
    await createPlanLimit({
      planId: plan.id,
      limitId: planResponseLimitId,
      value: responses,
    });
    participants &&
      (await createPlanLimit({
        planId: plan.id,
        limitId: planParticipantLimitId,
        value: participants,
      }));
  }
};

export const getPlanByExternalId = async (externalId) =>
  normalizePlanInfo([
    await Plan.findOne({
      where: {
        externalId,
      },
      include: [
        {
          model: PlanLimit,
          include: Limit,
        },
        {
          model: PlanTier,
          include: [
            {
              model: PlanFeature,
              include: Feature,
            },
          ],
        },
        PlanLocation,
        PlanUserStatus,
        PlanLength,
        PlanMediumConfig,
      ],
    }),
  ])[0];

export const getPlanId = (userId) =>
  User.findOne({
    where: {
      userId,
    },
    raw: true,
  }).then((data) => (data ? data.planId : null));

export const unlinkPlan = (externalId) =>
  Plan.update(
    {
      externalId: null,
    },
    {
      where: {
        externalId,
      },
    }
  );

export const toJSON = (plan) => {
  const copy = {
    ...plan,
    isFree: isFree(plan),
    tierName: (plan.plan_tier && plan.plan_tier.name) || null,
    displayName: (plan.plan_tier && plan.plan_tier.displayName) || null,
    isEnterprise: isEnterprise(plan.id),
  };
  delete copy.auth_users;
  delete copy.plan_tier;
  return copy;
};

export const getAllPlans = async () => {
  try {
    return await Plan.findAll({});
  } catch (err) {
    throw new BallotError({ id: 'GET_ALL_PLANS', message: err });
  }
};
