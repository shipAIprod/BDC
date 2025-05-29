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
  async (req, res, next) => {
    try {
      const token = req.headers.authorization;
      let user = { id: 'unregistered' };

      if (typeof token === 'string' && token.replace(bearerText, '') !== 'null') {
        user = await verifyToken({ jwtOwner, token });
      } else if (!optional) {
        throw new Error('Unauthorized');
      }

      // Attach user to request for downstream handlers if needed
      req.user = user;
      next();
    } catch (e) {
      console.log('Failed to authorize', e);
      res.status(401).json({ error: 'Unauthorized' });
    }
  };

export default {
  voterHandler: handler('voter'),
  voterHandlerOptional: handler('voter', true),
  appUserHandler: handler('appUser'),
};
