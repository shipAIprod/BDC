import subscription from '../../controllers/payment/subscription';

const handle = async (event) => {
  if(event.type === 'customer.subscription.deleted') {
   await subscription.clear(event.data.object.id);
  }
};

export default {
  handle
};