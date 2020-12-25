import PlanTier from '../../models/plan_tier';
import PlanLocation from '../../models/plan_location';
import PlanUserStatus from '../../models/plan_user_status';
import PlanLength from '../../models/plan_length';
import PlanMedium from '../../models/plan_medium';

const getTierByName = async (name) =>
  (name && await PlanTier.findOne({
    where: {
      name
    }
  }));

const getLocationByName = async (name) =>
  (name && await PlanLocation.findOne({
    where: {
      name
    }
  }));

const getUserStatusByName = async (name) =>
  (name && await PlanUserStatus.findOne({
    where: {
      name
    }
  }));

const getLengthByName = async (name) =>
  (name && await PlanLength.findOne({
    where: {
      name
    }
  }));

const getMedium = async ({ sms, web, twitter }) =>
  await PlanMedium.findOne({
    where: {
      sms,
      web,
      twitter
    }
  });

export default {
  tier: getTierByName,
  location: getLocationByName,
  userStatus: getUserStatusByName,
  length: getLengthByName,
  medium: getMedium
};