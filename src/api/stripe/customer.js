import subscription from '../../controllers/payment/subscription';
import * as userLib from '../../lib/users';
import gamify from '../../controllers/gamification';

const handle = async (event) => {
  if (event.type === 'customer.subscription.deleted') {
    await subscription.clear(event.data.object.id);
    const user = await userLib.getByStripeSubscriptionId(event.data.object.id);
    await gamify.setCanGamify(user.id, false);
  }
};

export default {
  handle
};