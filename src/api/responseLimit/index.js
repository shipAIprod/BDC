import * as responseLimitLib from '../../lib/responseLimit';
import * as planLib from '../../lib/plans/index';

export const insertResponseLimitsForExistingUsers = async (req, res, next) => {
  try {
    await responseLimitLib.insertResponseLimitsForExistingUsers();
    res.send({ message: 'successfully inserted' });
  } catch (err) {
    next(err);
  }
};

export const migrateUserPlanData = async (req, res, next) => {
  try {
    await responseLimitLib.migrateUserPlanData();
    res.send({ message: 'successfully migrated' });
  } catch (err) {
    next(err);
  }
};

const getMonthlyLimit = (planLimit) => {
  // Check if this plan includes the bonus by checking remainder
  const freeTrialResponses = 150;
  const hasBonus = (planLimit - freeTrialResponses) % 12 === 0;
  if (!hasBonus) {
    // No bonus - just divide by 12
    return Math.ceil(planLimit / 12);
  }

  // Has bonus - subtract bonus, divide by 12, add bonus back
  const baseYearlyResponses = planLimit - freeTrialResponses;
  return Math.ceil(baseYearlyResponses / 12) + freeTrialResponses;
};

const getUserInfo = async (req, res, next) => {
  try {
    const { user: { id: userId } } = req;
    const { planLimit } = await responseLimitLib.getPlanInfo(userId);
    const plan = await planLib.getByUserId(userId);
    // info: if plan is year, divide plan limit by 12
    req.planLimit = plan.plan_length.name === 'year' ? getMonthlyLimit(planLimit) : planLimit;
    req.responseCount = await responseLimitLib.getMonthlyResponseCount(userId);
    next();
  } catch (e) {
    next(e);
  }
};

const responseCount = (req, res) => {
  if (
    typeof req.planLimit !== 'undefined' &&
    typeof req.responseCount !== 'undefined'
  ) {
    res.send({
      responseCount: req.responseCount,
      planLimit: req.planLimit
    });
  } else {
    res.send({
      responseCount: 0,
      planLimit: 0
    });
  }
};

export const validateResponseLimit = (req, res, next) => {
  if (
    !req.body.isActive ||
    (typeof req.responseCount !== 'undefined' &&
      typeof req.planLimit !== 'undefined' &&
      req.responseCount < req.planLimit) // Checks total responses against plan limit
  ) {
    next();
  } else {
    res.status(400).json({ error: 'User response Limit reached!' });
  }
};

export const getResponseCount = [getUserInfo, responseCount];
export const checkResponseLimit = [getUserInfo, validateResponseLimit];
