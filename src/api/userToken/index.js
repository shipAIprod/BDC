import * as userLib from '../../lib/users';
import BallotError from '../../lib/errors/BallotError';

const attachToRequest = async (req, res, next) => {
  try {
    req.data = req.data || {};
    const {
      token: externalToken
    } = req.data;

    const userToken = externalToken ? await userLib.getUserToken(externalToken) : {};
    const userId = (userToken || {}).userId || (req.token || {}).id;
    if (!userId) {
      throw new BallotError({ message: 'Unauthorized', id: 'GET_USER_BY_TOKEN', statusCode: 401 });
    }
    req.user = await userLib.getOne(userId);
    req.data.permissions = {
      producerMode: (userToken || {}).producerMode || true
    };
    next();
  } catch(e) {
    next(e);
  }
};

const get = (req) => {
  if (req.headers.authorization) {
    if (req.headers.authorization.split(' ')[0] === 'Bearer') {
      return req.headers.authorization.split(' ')[1];
    } else if (req.headers.authorization.split(' ')[0] === 'apiKey') {
      req.data = req.data || {};
      req.data.token = req.headers.authorization.split(' ')[1];
    }
  }
  return null;
}

export default {
  get,
  attachToRequest
};
