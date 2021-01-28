import BallotError from '../errors/BallotError';
import User from '../../models/user';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier';
import PlanMediumConfig from '../../models/plan_medium_config';

const DEFAULT_SCOPE = Object.freeze([PlanTier, PlanMediumConfig]);

export const ENTERPRISE_PLAN_ID = 12;
export const WEB_ONLY_PLAN_ID = 8;

export const isFree = (price) => price === 0;

export const isEnterprise = (id) => id === ENTERPRISE_PLAN_ID;

export const isWebOnly = ({ web, sms, twitter }) => web && !sms && !twitter;

export const getByUserId = async (userId) => {
  try {
    return await Plan.findOne({
      include: DEFAULT_SCOPE.concat([{
        model: User,
        where: {
          id: userId
        }
      }])
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'PLANS_GET_BY_USER_ID', statusCode: 500 });
  }
};

export const assignWebOnlyPlan = async (userId) => {
  try {
    return await User.update({
      planId: WEB_ONLY_PLAN_ID
    }, {
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'ASSIGN_WEB_ONLY_PLAN', statusCode: 500 });
  }
};

export const toJSON = (plan) => {
  const copy = {
    ...plan,
    isFree: isFree(plan.price),
    tierName: plan.plan_tier && plan.plan_tier.name || null,
    isEnterprise: isEnterprise(plan.id)
  };
  delete copy.auth_users;
  delete copy.plan_tier;
  return copy;
};