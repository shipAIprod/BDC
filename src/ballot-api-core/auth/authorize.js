import jwt from 'jsonwebtoken';
import * as utils from './utils';
const bearerText = 'Bearer ';

const getPolicyDocument = ({ user, methodArn }) => {
  const { id } = user;
  const context = utils.policyContext(user);
  return utils.buildIAMPolicy(id, 'Allow', methodArn, context);
};

const verifyToken = ({ jwtOwner, token }) =>
  new Promise((y, n) =>
    jwt.verify(
      token.replace(bearerText, ''),
      jwtOwner === 'appUser' ? process.env.APP_USER_JWT_SECRET : process.env.VOTER_JWT_SECRET,
      (err, decoded) => (err ? n(err) : y(decoded)),
    ),
  );

const handler =
  (jwtOwner = 'voter', optional = false) =>
  async (event) => {
    try {
      const { headers: { authorization: token } } = event;
      let user = {
        id: 'unregistered',
      };

      if (typeof token === 'string' && token.replace(bearerText, '') !== 'null') {
        // @todo revisit this solution
        user = await verifyToken({ jwtOwner, token });
      } else if (!optional) {
        throw new Error('Unauthorized');
      }

      return { principalId: user.id };
    } catch (e) {
      console.log('Failed to authorize', e);
      throw new Error('Unauthorized');
    }
  };

export default {
  voterHandler: handler('voter'),
  voterHandlerOptional: handler('voter', true),
  appUserHandler: handler('appUser'),
};
