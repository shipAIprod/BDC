const jwt = require('jsonwebtoken');
const utils = require('./utils');
const bearerText = 'Bearer ';

const getPolicyDocument = ({ user, methodArn }) => {
  const {
    id
  } = user;
  const context = utils.policyContext(user);
  return utils.buildIAMPolicy(id, 'Allow', methodArn, context);
};

const verifyToken = ({ jwtOwner, token }) => new Promise((y, n) =>
  jwt.verify(token.replace(bearerText, ''), jwtOwner === 'appUser' ? process.env.APP_USER_JWT_SECRET : process.env.VOTER_JWT_SECRET, (err, decoded) =>
    err ? n(err) : y(decoded)
  )
);

const handler = (jwtOwner = 'voter', optional = false) => async (event) => {
  try {
    const {
      authorizationToken: token
    } = event;
    let user = {
      id: 'unregistered'
    };

    if (typeof token === 'string' && token.replace(bearerText, '') !== 'null') { // @todo revisit this solution
      user = await verifyToken({ jwtOwner, token });
    } else if (!optional) {
      throw new Error('Unauthorized');
    }

    return getPolicyDocument({
      user,
      // This format breaks the policy document on local development
      methodArn: `arn:aws:execute-api:${process.env.AWS_REGION_ID}:${process.env.AWS_ACCOUNT_ID}:*/${process.env.AWS_STAGE}/*`
    });
  } catch (e) {
    console.log('Failed to authorize', e);
    throw new Error('Unauthorized');
  }
};

module.exports = {
  voterHandler: handler('voter'),
  voterHandlerOptional: handler('voter', true),
  appUserHandler: handler('appUser')
};