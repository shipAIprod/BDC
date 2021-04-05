import resourceLimitController from '../../controllers/responseLimit/index';
import * as userInfoLib from '../../lib/userInfo';
import track from '../../lib/providers/tracking';
import * as planLib from '../../lib/plans';
import * as userSettingsLib from '../../lib/userSettings';

const handle = async (event) => {
  if (event.type !== 'invoice.payment_succeeded' || event.data.object.total === 0) return;
  const { userId, email, accountName } = await userSettingsLib.findBySubscriptionId(event.data.object.subscription);
  if (!userId) return;
  console.log('User for invoice.payment_succeeded', userId, email, accountName);


  const planId = await planLib.getPlanId(userId);
  const plan = await planLib.getByPlanId(planId);

  if (!plan) return;

  plan.recurring = true;
  if (plan.length === 'year') {
    plan.responses *= 12;
  }
  await userInfoLib.update({ userId, planId: plan.id });
  await resourceLimitController.updateLimit({ plan, userId });
  await userSettingsLib.updateActivatingDate(userId, plan.length);
  await userSettingsLib.resetDeactivatingDate(userId);
  await track({
    event_type: 'billing',
    user_id: email,
    event_properties: {
      plan,
      type: 'recurring'
    },
    user_properties: {
      userId,
      accountName
    },
    price: plan.recurringPrice,
    revenue: plan.recurringPrice,
    productId: plan.id
  });
};

export default {
  handle
};
