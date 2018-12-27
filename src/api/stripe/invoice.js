import UserSettings from '../../models/user_settings';
import userSettings from '../../controllers/user/settings';
import resourceLimitController from '../../controllers/responseLimit/index';
import planController from '../../controllers/plan/index';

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
  resourceLimitController.getPlanInfo(userInfo.userId, async (plan) => {
    resourceLimitController.updateLimit(plan.id, userInfo.userId);
    await userSettings.updateActivatingDate(userInfo.userId);
  });
};

export default {
  handle
};