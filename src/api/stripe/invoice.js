import resourceLimitController from '../../controllers/responseLimit/index';
import * as userInfoLib from '../../lib/userInfo';
import * as planLib from '../../lib/plans';
import * as userSettingsLib from '../../lib/userSettings';

const handle = async (event) => {
  if (event.type !== 'invoice.payment_succeeded' || event.data.object.total === 0) return;
  const userInfo = await userSettingsLib.findBySubscriptionId(event.data.object.subscription);
  if (!userInfo) return;
  console.log('User for invoice.payment_succeeded', userInfo.dataValues);


  const planId = await planLib.getPlanId(userInfo.userId);
  const plan = await planLib.getByPlanId(planId);

  if (!plan) return;

  plan.recurring = true;
  if (plan.length === 'year') {
    plan.responses *= 12;
  }
  await userInfoLib.update({ userId: userInfo.userId, planId: plan.id });
  await resourceLimitController.updateLimit({ plan, userId: userInfo.userId });
  await userSettingsLib.updateActivatingDate(userInfo.userId, plan.length);
  await userSettingsLib.resetDeactivatingDate(userInfo.userId);
};

export default {
  handle
};
