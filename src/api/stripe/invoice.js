import UserSettings from '../../models/user_settings';
import userSettings from '../../controllers/user/settings';
import resourceLimitController from '../../controllers/responseLimit/index';
import planController from '../../controllers/plan/index';
import userPlan from '../../controllers/user/plan';

const getUserFromSubscriptionId = async (subscriptionId) =>
  await UserSettings.findOne({
    where: {
      stripeSubscriptionId: subscriptionId
    }
  });

const handle = async (event) => {
  if(event.type !== 'invoice.payment_succeeded') return;
  const userInfo = await getUserFromSubscriptionId(event.data.object.subscription);
  if(!userInfo) return;
  console.log('User for invoice.payment_succeeded', userInfo.dataValues);
  resourceLimitController.getPlanInfo(userInfo.userId, async (plan) => {
    planController.getPlanById(await userPlan.getPlanId(userInfo.userId),
      async (planInfo) => {
        if(!planInfo) return;
        plan = Object.assign(plan, planInfo);
        plan.recurring = true;
        resourceLimitController.updateLimit(plan, userInfo.userId);
        await userSettings.updateActivatingDate(userInfo.userId, plan.length);
      },
      (err) => {}
    );
  });
};

export default {
  handle
};