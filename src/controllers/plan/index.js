import Plan from '../../models/plan';
import PlanLimit from '../../models/plan_limit';
import PlanTier from '../../models/plan_tier';
import PlanLength from '../../models/plan_length';
import PlanUserStatus from '../../models/plan_user_status';
import PlanLocation from '../../models/plan_location';
import Limit from '../../models/limit';
import Feature from '../../models/feature';
import PlanFeature from '../../models/plan_feature';

const normalizePlanInfo = (plansInfo) =>
  plansInfo.map((plan) => {
    plan.name = plan.plan_tier.name;
    plan.location = plan.plan_location.name;
    plan.user_status = plan.plan_user_status.name;
    plan.length = plan.plan_length.name;
    return plan;
  });

const filterPlanList = (planList) =>
  planList.filter((plan) => ['Web Only', 'enterprise'].indexOf(plan.name) === -1);

const getPlanById = (planId, successClb, errorClb) => {
  Plan.findOne({
    where: {
      id: planId
    },
    include: [
      {
        model: PlanLimit,
        include: Limit
      }, {
        model: PlanFeature,
        include: Feature
      },
      PlanTier,
      PlanLocation,
      PlanUserStatus,
      PlanLength
    ]
  })
  .then(plan => {
    if (plan) {
      successClb(normalizePlanInfo([plan])[0]);
    } else {
      errorClb();
    }
  })
  .catch(err => {
    console.log('error when getting plan by id', planId, err);
    errorClb(err);
  });
};

const getPlans = (successClb, errorClb) => {
  Plan.findAll({
    include: [
      { model: PlanLimit, include: Limit },
      { model: PlanFeature, include: Feature },
      PlanTier,
      PlanLocation,
      PlanUserStatus,
      PlanLength
    ],
    order: [
      ['price', 'ASC'],
    ]
  })
  .then(planList => {
    if (planList) {
      successClb(filterPlanList(normalizePlanInfo(planList)));
    } else {
      errorClb();
    }
  }).catch(err => {
    console.log(err);
    errorClb(err);
  });
};

export default {
  getPlanById,
  getPlans
};
