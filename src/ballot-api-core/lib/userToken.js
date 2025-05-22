const uuid = require('uuid');
const { sha256 } = require('../utils/hash');
const BallotError = require('./BallotError');
const utils = require('../utils');
const UserToken = require('../../models/user_token');

exports.getUserTokenById = async (userTokenId) => {
  try {
    const userToken = await UserToken.findOne({
      where: { userTokenId },
    });
    return userToken ? userToken.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_TOKEN_BY_ID',
      statusCode: 400,
    });
  }
};

exports.getUserToken = async (token) => {
  try {
    const userToken = await UserToken.findOne({
      where: { token },
    });
    return userToken ? userToken.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_TOKEN',
      statusCode: 400,
    });
  }
};

exports.getTokenByUser = async (userId) => {
  try {
    const userToken = await UserToken.findOne({
      where: { userId },
    });
    return userToken ? userToken.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_TOKEN',
      statusCode: 400,
    });
  }
};

exports.generateUserToken = async (userId, { producerMode }) => {
  try {
    const token = sha256(`${userId}${new Date().getTime()}`);
    const userTokenId = uuid.v4();
    const userToken = await UserToken.create({
      userTokenId,
      token,
      userId,
      createdAt: new Date(),
      expiresAt: utils.daysFromNow(14),
      producerMode,
    });
    return userToken.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GENERATE_USER_TOKEN',
      statusCode: 400,
    });
  }
};

exports.deleteUserToken = async (userId, token) => {
  try {
    const result = await UserToken.destroy({
      where: {
        userId,
        token,
      },
    });
    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'DELETE_USER_TOKEN',
      statusCode: 500,
    });
  }
};
