import userSettings from '../../controllers/user/settings';
import resourceLimitController from '../../controllers/responseLimit/index';
import planController from '../../controllers/plan/index';
import userPlan from '../../controllers/user/plan';
import * as userInfoLib from '../../lib/userInfo';
import * as userLib from '../../lib/users';
import track from '../../lib/providers/tracking';

const handle = async (event) => {
  if (event.type !== 'invoice.payment_succeeded' || event.data.object.total === 0) return;
  const { userId, email, accountName } = await userLib.getByStripeSubscriptionId(event.data.object.subscription);
  if (!userId) return;
  console.log('User for invoice.payment_succeeded', userId, email, accountName);
  planController.getPlanById(await userPlan.getPlanId(userId),
    async (plan) => {
      if (!plan) return;
      plan.recurring = true;
      if (plan.length === 'year') {
        plan.responses *= 12;
      }
      await userInfoLib.update({ userId, planId: plan.id });
      await resourceLimitController.updateLimit({ plan, userId });
      await userSettings.updateActivatingDate(userId, plan.length);
      await userSettings.resetDeactivatingDate(userId);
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
    },
    (err) => {}
  );
};

export default {
  handle
};
