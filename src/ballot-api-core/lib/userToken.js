import BallotError from './BallotError';
import UserToken from '../../models/user_token';
import { sha256 } from '../utils/hash';
import { v4 as uuid } from 'uuid';

export const getUserTokenById = async (userTokenId) => {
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

export const getUserToken = async (token) => {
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

export const getTokenByUser = async (userId) => {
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

export const generateUserToken = async (userId, { producerMode }) => {
  try {
    const token = sha256(`${userId}${new Date().getTime()}`);
    const userTokenId = uuid.v4();
    const userToken = await UserToken.create({
      userTokenId,
      token,
      userId,
      createdAt: new Date(),
      expiresAt: daysFromNow(14),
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

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toUTCString();
};

export const deleteUserToken = async (userId, token) => {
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
