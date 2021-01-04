import PlanController from '../../controllers/plan/index';
import * as planLib from '../../lib/plans';

/* 
 * TODO: PATTERN FIXES
 * - QUERY PARAMETER CHECK MIDDLEWARES
 * - ERROR HANDLING
 */
export const getAll = async (req, res) => {
  const {
    length,
    location,
    userStatus,
    isRecurring,
    responses,
    mediums
  } = req.query;
  if (!location || !userStatus) {
    return res.json([]);
  }
  res.json(await PlanController.getPlansByCharacteristics({
    length: length || null,
    location,
    userStatus,
    isRecurring: +isRecurring || null,
    responses: responses || null,
    mediums: (mediums || 'web,sms,twitter').split(',')
  }));
};

export const toJSON = (req, res) => {
  const {
    data: {
      plan,
      plans
    }
  } = req;

  if (plan) {
    return res.json(planLib.toJSON(plan.get()));
  }
  if (plans) {
    return res.json(plans.map((plan) => planLib.toJSON(plan.get())));
  }

  res.sendStatus(404);
};