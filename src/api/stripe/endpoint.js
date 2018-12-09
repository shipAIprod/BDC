import crypto from 'crypto';

const auth = (username, password) => {
  const hash = crypto
               .createHmac('sha256', '')
               .update(`${username}.${password}`)
               .digest('hex');
  console.log('auth', username, password, hash, process.env.stripeEndpointAuth);
  return hash === process.env.stripeEndpointAuth;
};

export default {
  auth
};