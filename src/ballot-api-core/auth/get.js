const BallotError = require('../lib/BallotError');
const errorHandler = require('../lib/errorHandler');
const response = require('../lib/response');
const voterLib = require('../lib/voter');

exports.userId = async (event, res) => {
  try {
    const {
      pathParameters: {
        email
      }
    } = event;
    if (!email) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_ID_BY_EMAIL',
        statusCode: 400
      });
    }
    const user = await voterLib.getVoterByEmail(email);
    return res.json(response.success({ id: user.userId }));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

exports.userInfo = async (event) => {
  try {
    const {
      pathParameters: {
        voterId
      }
    } = event;
    if (!voterId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_WITH_VOTER_ID',
        statusCode: 400
      });
    }
    const { email, name, accountName, birthday } = await voterLib.getVoterById(voterId);
    return response.success({ email, name, accountName, birthday });
  } catch (e) {
    await errorHandler(e);
    return response.failure(e);
  }
};

exports.userInfoByExternalId = async (event, res) => {
  try {
    const {
      pathParameters: {
        token
      }
    } = event;
    if (!token) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'USER_INFO_BY_EXTERNAL_ID',
        statusCode: 400
      });
    }
    const user = await voterLib.findVoterByExternalToken(token);
    if (!user) {
      throw new BallotError({
        message: 'no user found',
        id: 'LOGIN_BY_EXTERNAL_TOKEN_NOT_FOUND',
        statusCode: 404
      });
    }
    const { email, name, accountName, birthday, tokenExpireDate } = user;
    const now = (new Date()).getTime();
    if (tokenExpireDate < now) {
      throw new BallotError({
        message: 'The provided code has expired',
        id: 'LOGIN_BY_EXTERNAL_TOKEN_EXPIRED',
        statusCode: 400
      });
    }
    return res.json(response.success({ email, name, accountName, birthday, token }));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};
