import { Op } from 'sequelize';
import BallotError from './BallotError';
import AuthenticationUser from '../../models/authentication_user';

export const getVoterByEmail = async (email) => {
  try {
    const user = await AuthenticationUser.findOne({
      where: { email },
    });
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_BY_EMAIL',
      statusCode: 400,
    });
  }
};

export const getVoterByEmailAndAccount = async (email, accountName) => {
  try {
    const user = await AuthenticationUser.findOne({
      where: { email, accountName },
    });
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_BY_EMAIL_AND_ACCOUNT',
      statusCode: 400,
    });
  }
};

export const getVoterById = async (voterId) => {
  try {
    const user = await AuthenticationUser.findByPk(voterId);
    return user ? user.get({ plain: true }) : {};
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_BY_ID',
      statusCode: 500,
    });
  }
};

export const getVotersByIds = async (voterIds) => {
  try {
    const voters = await AuthenticationUser.findAll({
      where: {
        userId: {
          [Op.in]: voterIds,
        },
      },
    });
    return voters.map((voter) => voter.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTERS_BY_ID',
      statusCode: 400,
    });
  }
};

export const saveLastLoginDate = async (userId) => {
  try {
    const now = new Date();
    await AuthenticationUser.update({ lastLoginDate: now }, { where: { userId } });
    const updatedUser = await AuthenticationUser.findByPk(userId);
    return updatedUser ? updatedUser.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SAVE_LOGIN_DATE',
      statusCode: 400,
    });
  }
};

export const updateOptIn = async (userId, value) => {
  try {
    await AuthenticationUser.update({ optIn: value }, { where: { userId } });
    const updatedUser = await AuthenticationUser.findByPk(userId);
    return updatedUser ? updatedUser.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_OPTIN',
      statusCode: 400,
    });
  }
};

export const createVoter = async (userInfo) => {
  try {
    await AuthenticationUser.create(userInfo);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CREATE_VOTER',
      statusCode: 500,
    });
  }
};

export const findVoterByExternalToken = async (token) => {
  try {
    const user = await AuthenticationUser.findOne({
      where: { externalToken: token },
    });
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'FIND_USER_BY_EXTERNAL_TOKEN',
      statusCode: 404,
    });
  }
};

export const checkDuplicateNames = async (name) => {
  try {
    const users = await AuthenticationUser.findAll({
      where: {
        name: {
          [Op.like]: `${name}%`,
        },
      },
    });
    return users.map((user) => user.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHECK_DUPLICATE_NAMES',
      statusCode: 404,
    });
  }
};

/**
 * Get authentication users by list of userIds
 * @param {String[]} userIds
 * @returns {Promise<AuthenticationUser[]>}
 */
export const getVotersByAccountName = async (accountName) => {
  try {
    const users = await AuthenticationUser.findAll({
      where: { accountName },
      attributes: [
        'userId',
        'name',
        'email',
        'picture',
        'provider',
        'lastLoginDate',
        'birthday',
        'extras',
        'optIn',
        'loginWithoutPass',
        'updatedAt'
      ],
    });
    return users.map((user) => user.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTERS_BY_ACCOUNTNAME',
      statusCode: 500,
    });
  }
};
