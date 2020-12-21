import UserSettings from '../../models/user_settings';
import userSettings from '../../controllers/user/settings';
import resourceLimitController from '../../controllers/responseLimit/index';
import planController from '../../controllers/plan/index';
import userPlan from '../../controllers/user/plan';
import * as userInfoLib from '../../lib/userInfo';

const getUserFromSubscriptionId = (subscriptionId) =>
  UserSettings.findOne({
    where: {
      stripeSubscriptionId: subscriptionId
    }
  });

const handle = async (event) => {
  if(event.type !== 'invoice.payment_succeeded' || event.data.object.total === 0) return;
  const userInfo = await getUserFromSubscriptionId(event.data.object.subscription);
  if(!userInfo) return;
  console.log('User for invoice.payment_succeeded', userInfo.dataValues);
  planController.getPlanById(await userPlan.getPlanId(userInfo.userId),
    async (plan) => {
      if(!plan) return;
      plan.recurring = true;
      if(plan.length === 'year') {
        plan.responses *= 12;
      }
      await userInfoLib.update({ userId: userInfo.userId, planId: plan.id });
      await resourceLimitController.updateLimit({ plan, userId: userInfo.userId });
      await userSettings.updateActivatingDate(userInfo.userId, plan.length);
      await userSettings.resetDeactivatingDate(userInfo.userId);
    },
    (err) => {}
  );
};

export default {
  handle
};
