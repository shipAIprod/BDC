import * as userLib from '../../lib/users';
import BallotError from '../../lib/errors/BallotError';

export const attachToRequest = async (req, res, next) => {
  try {
    req.data = req.data || {};
    const {
      token: externalToken
    } = req.data;

    const userToken = externalToken ? await userLib.getUserToken(externalToken) : {};
    const userId = (userToken || {}).userId || (req.token || {}).id;
    if (!userId) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'GET_USER_BY_TOKEN',
        statusCode: 401
      });
    }
    req.user = await userLib.getOne(userId);
    req.data.permissions = {
      producerMode: (userToken || {}).producerMode || true
    };
    next();
  } catch (e) {
    next(e);
  }
};

export const get = (req) => {
  if (req.headers.authorization) {
    const [tokenType, token] = req.headers.authorization.split(' ');
    if (tokenType === 'Bearer') return token;
    if (tokenType === 'apiKey') {
      req.data = {
        ...req.data,
        token
      }
    }
  }
  return null;
};

