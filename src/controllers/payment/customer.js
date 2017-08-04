import Stripe from 'stripe';
import UserSettings from '../../models/user_settings';

let getCustomerId = (userId, clb) => {
  UserSettings.findOne({where: {userId: userId}})
  .then((userSettings) => {
    clb(userSettings.stripeCustomerId);
  }).catch(err => {
    console.log('error getting user', err);
  });
  //get customerId from DB
  // If exist check the card expiry date
  // you cannot call create customer inside of this function because the create customer function uses token
};

let create = (email, source, clb) => {
  let stripe = Stripe(process.env.stripeSecretKey);
  console.log(email, source);
  stripe.customers.create({
    email,
    source,
  }).then(function (customer) {
    clb(customer.id);
  });
};

export default {
  create,
  getCustomerId
}
