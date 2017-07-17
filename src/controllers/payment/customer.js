
let stripe = require("stripe")("sk_test_GbCK3jYIUQe5uAXZBhdeOarW");

let getCustomerId = () => {
  //get customerId from DB
  // If exist check the card expiry date
  // you cannot call create customer inside of this function because the create customer function uses token
};

let create = (email, source, clb) => {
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
