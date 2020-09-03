import * as userLib from '../../lib/users';
import BallotError from '../../lib/errors/BallotError';

const attachToRequest = async (req, res, next) => {
  try {
    req.data = req.data || {};
    const {
      params: {
        token
      }
    } = req;
    const { userId, producerMode } = await userLib.getUserToken(token);
    if (!userId) {
      throw new BallotError({ message: 'Unauthorized', id: 'GET_USER_BY_TOKEN', statusCode: 401 });
    }
    req.user = await userLib.getOne(userId);
    req.data.permissions = {
      producerMode
    };
    next();
  } catch(e) {
    next(e);
  }
};

export default {
  attachToRequest
};
