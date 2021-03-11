import Plan from '../../models/plan';
import PlanLimit from '../../models/plan_limit';
import PlanTier from '../../models/plan_tier';
import PlanLength from '../../models/plan_length';
import PlanUserStatus from '../../models/plan_user_status';
import PlanLocation from '../../models/plan_location';
import PlanMediumConfig from '../../models/plan_medium_config';
import Limit from '../../models/limit';
import Feature from '../../models/feature';
import PlanFeature from '../../models/plan_feature';
const { Op } = require('sequelize');

const planResponseLimitId = 1;
const planParticipantLimitId = 2;

const normalizePlanInfo = (plansInfo) =>
  plansInfo.map((plan) => {
    if (plan) {
      plan = plan.dataValues;
      Object.assign(plan, {
        name: plan.plan_tier.name,
        location: plan.plan_location.name,
        userStatus: plan.plan_user_status.name,
        length: plan.plan_length.name,
        responses: ((plan.plan_limits || []).find(({ limitId }) => limitId === planResponseLimitId) || {}).value,
        participants: ((plan.plan_limits || []).find(({ limitId }) => limitId === planParticipantLimitId) || {}).value
      });
      plan.features = [];
      for (const i in plan.plan_tier.plan_features) {
        const featureInfo = plan.plan_tier.plan_features[i];
        plan.features.push({
          name: featureInfo.feature.name,
          displayName: featureInfo.feature.displayName,
          description: featureInfo.feature.description,
          isEnabled: featureInfo.isEnabled,
          extra: featureInfo.feature.extra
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

const filterOutSpecialPlans = (planList, keepEnterprise = false) =>
  planList.filter((plan) => ['Web Only', keepEnterprise ? '' : 'enterprise', 'noPlan'].indexOf(plan.name) === -1);

const getPlanByExternalId = async (externalId) =>
  normalizePlanInfo([await Plan.findOne({
    where: {
      externalId
    },
    include: [
      {
        model: PlanLimit,
        include: Limit
      },
      {
        model: PlanTier,
        include: [{
          model: PlanFeature,
          include: Feature
        }]
      },
      PlanLocation,
      PlanUserStatus,
      PlanLength,
      PlanMediumConfig
    ]
  })])[0];

const getPlanById = (planId, successClb, errorClb) => {
  if (!planId) {
    return errorClb(true);
  }
  Plan.findOne({
    where: {
      id: planId
    },
    include: [
      {
        model: PlanLimit,
        include: Limit
      }, {
        model: PlanTier,
        include: [{
          model: PlanFeature,
          include: Feature
        }]
      },
      PlanLocation,
      PlanUserStatus,
      PlanLength,
      PlanMediumConfig
    ]
  })
  .then((plan) => {
    if (plan) {
      successClb(normalizePlanInfo([plan])[0]);
    } else {
      errorClb(true);
    }
  })
  .catch((err) => {
    errorClb(err);
  });
};

const getPlanByIdAsync = async (planId) =>
  normalizePlanInfo([await Plan.findOne({
    where: {
      id: planId
    },
    include: [
      {
        model: PlanLimit,
        include: Limit
      }, {
        model: PlanTier,
        include: [{
          model: PlanFeature,
          include: Feature
        }]
      },
      PlanLocation,
      PlanUserStatus,
      PlanLength,
      PlanMediumConfig
    ]
  })])[0];

const getPlans = (successClb, errorClb, keepEnterprise = false) => {
  Plan.findAll({
    include: [
      { model: PlanLimit, include: Limit },
      {
        model: PlanTier,
        include: [{
          model: PlanFeature,
          include: Feature,
          order: [
            ['featureId', 'ASC']
          ]
        }]
      },
      PlanLocation,
      PlanUserStatus,
      PlanLength,
      PlanMediumConfig
    ],
    order: [
      ['price', 'ASC'],
    ]
  })
  .then((planList) => {
    if (planList) {
      successClb(filterOutSpecialPlans(normalizePlanInfo(planList), keepEnterprise));
    } else {
      errorClb(true);
    }
  }).catch((err) => {
    errorClb(err);
  });
};

const getPlanByCharacteristics = async ({ tierId, locationId, userStatusId, lengthId, mediumId }) =>
  normalizePlanInfo([await Plan.findOne({
    include: [
      {
        model: PlanLimit,
        include: Limit
      },
      {
        model: PlanTier,
        where: {
          id: tierId
        },
        include: [{
          model: PlanFeature,
          include: Feature
        }]
      },
      {
        model: PlanLocation,
        where: {
          id: locationId
        }
      },
      {
        model: PlanUserStatus,
        where: {
          id: userStatusId
        }
      },
      {
        model: PlanLength,
        where: {
          id: lengthId
        }
      },
      {
        model: PlanMediumConfig,
        where: {
          id: mediumId
        }
      }
    ]
  })])[0];

const getPlansByCharacteristics = async ({ location, userStatus, length, responses, mediums }) =>
  filterOutSpecialPlans(normalizePlanInfo(await Plan.findAll({
    where: {
      externalId: {
        [Op.ne]: null
      }
    },
    include: [
      {
        model: PlanLimit,
        where: !responses ? {
          limitId: {
            [Op.ne]: null
          }
        } : {
          limitId: planResponseLimitId,
          value: {
            [Op.gte]: responses
          }
        },
        include: Limit
      },
      {
        model: PlanTier,
        include: [{
          model: PlanFeature,
          include: Feature,
          order: [
            ['featureId', 'ASC']
          ]
        }]
      },
      {
        model: PlanLocation,
        where: {
          name: location
        }
      },
      {
        model: PlanUserStatus,
        where: {
          name: userStatus
        }
      },
      {
        model: PlanLength,
        where: {
          name: !length ? {
            [Op.ne]: null
          } : length
        }
      },
      {
        model: PlanMediumConfig,
        where: {
          web: mediums.includes('web'),
          sms: mediums.includes('sms'),
          twitter: mediums.includes('twitter')
        }
      }
    ],
    order: [
      ['price', 'ASC'],
    ]
  })));

const createPlanLimit = async ({ planId, value, limitId }) =>
  await PlanLimit.build({
    planId,
    limitId,
    value
  }).save();

const createPlan = async ({ externalId, price, recurringPrice, tierId, locationId, userStatusId, lengthId, mediumId }) =>
  await Plan.build({
    externalId,
    price,
    recurringPrice,
    tierId,
    locationId,
    userStatusId,
    lengthId,
    mediumId
  }).save();

const setupNewPlan = async ({
  externalId,
  price,
  recurringPrice,
  tierId,
  locationId,
  userStatusId,
  lengthId,
  responses,
  participants,
  mediumId
}) => {
  price = price || null;
  const plan = await createPlan({ externalId, price, recurringPrice, tierId, locationId, userStatusId, lengthId, setupNewPlan, mediumId });
  if (plan) {
    await createPlanLimit({
      planId: plan.id,
      limitId: planResponseLimitId,
      value: responses
    });
    participants && await createPlanLimit({
      planId: plan.id,
      limitId: planParticipantLimitId,
      value: participants
    });
  }
};

const unlinkPlan = async (externalId) =>
  await Plan.update({
    externalId: null,
  }, {
    where: {
      externalId
    }
  });

const updatePlanResponses = async ({ planId, responses }) =>
  await PlanLimit.update({
    value: responses
  }, {
    where: {
      planId,
      limitId: planResponseLimitId
    }
  })
  .then(async (status) => !status[0] && await createPlanLimit({
    planId,
    limitId: planResponseLimitId,
    value: responses
  }));

const updatePlanParticipants = async ({ planId, participants }) =>
  await PlanLimit.update({
    value: participants
  }, {
    where: {
      planId,
      limitId: planParticipantLimitId
    }
  })
  .then(async (status) => !status[0] && await createPlanLimit({ 
    planId,
    limitId: planParticipantLimitId,
    value: participants
  }));

const updatePlan = ({ planId, externalId, price, recurringPrice, responses, participants }) => {
  const params = {
    externalId
  };
  const updates = [];
  params.price = price || null;
  if (recurringPrice) {
    params.recurringPrice = recurringPrice;
  }
  updates.push(Plan.update(params, {
    where: {
      id: planId
    }
  }));
  responses && updates.push(updatePlanResponses({ planId, responses }));
  participants && updates.push(updatePlanParticipants({ planId, participants }));
  return Promise.all(updates);
};

export default {
  getPlanById,
  getPlanByIdAsync,
  getPlanByExternalId,
  getPlanByCharacteristics,
  getPlansByCharacteristics,
  getPlans,
  setupNewPlan,
  unlinkPlan,
  updatePlan
};
