import Plan from '../../models/plan';
import PlanLimit from '../../models/plan_limit';
import Limit from '../../models/limit';
import Feature from '../../models/feature';
import PlanFeature from '../../models/plan_feature';

const getPlanById = (planId, successClb, errorClb) => {
  Plan.findOne({
    where: {
      id: planId
    }, include: [
      {
        model: PlanLimit,
        include: Limit
      }, {
        model: PlanFeature,
        include: Feature
      }
    ]
  })
  .then(plan => {
    if (plan) {
      successClb(plan);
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
    where: { internalId: { $and: [{ $ne: 'web_only' }, { $ne: 'enterprise' }] } },
    include: [{ model: PlanLimit, include: Limit },
      { model: PlanFeature, include: Feature }
    ],
    order: [
      ['price', 'ASC'],
    ]
  })
  .then(planList => {
    if (planList) {
      successClb(planList);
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
