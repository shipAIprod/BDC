import crypto from 'crypto';

const auth = (username, password) => {
  const hash = crypto
               .createHmac('sha256', '')
               .update(`8089965cee2a4b385080857e13cce5b58${username}.${password}d3f8dd0969deafa80dbbe9b096583af`)
               .digest('hex');
  console.log('auth', username, password, hash, process.env.stripeEndpointAuth);
  return hash === process.env.stripeEndpointAuth;
};

export default {
  auth
};