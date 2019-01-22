import crypto from 'crypto';

const auth = (username, password) => {
  if(process.env.NODE_ENV === 'local') {
    return true;
  }
  const hash = crypto
               .createHmac('sha256', process.env.stripeEndpointAuthSecret)
               .update(`${username}.${password}`)
               .digest('hex');
  return hash === process.env.stripeEndpointAuth;
};

export default {
  auth
};