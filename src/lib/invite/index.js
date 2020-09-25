import Invite from '../../models/invite';
import BallotError from '../errors/BallotError';
import * as userInfoLib from '../userinfo';
import * as usersLib from '../users';
import hashGen from 'hash.js';
import moment from 'moment';
import { Op } from 'sequelize';
const expiryPeriodInDays = 7;

export const getCount = async (userId) => {
  try {
    return await Invite.count({
      where: {
        userId,
        isDeleted: false
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_GET_COUNT', statusCode: 500 });
  }
};

export const getLimit = async (userId) => {
  try {
    const {
      inviteLimit
    } = await userInfoLib.get(userId);
    return inviteLimit;
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_GET_LIMIT', statusCode: 500 });
  }
};

export const setLimit = async ({ userId, limit }) => {
  try {
    await userInfoLib.update({
      userId,
      inviteLimit: +limit
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_GET_LIMIT', statusCode: 500 });
  }
};

export const getAll = async (userId) => {
  try {
    const records = await Invite.findAll({
      where: {
        userId,
        isDeleted: false
      },
      raw: true
    });
    return records.map(({ id: inviteId, externalEmail, invitedUserId, createdAt }) => ({
      inviteId,
      externalEmail,
      createdAt,
      status: invitedUserId ? 'Signed Up' : createdAt < moment().subtract(expiryPeriodInDays, 'days').toDate() ? 'Expired' : 'Pending'
    }));
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_GET_ALL', statusCode: 500 });
  }
};

export const getInvitedUsers = async (userId) => {
  try {
    const records = await Invite.findAll({
      where: {
        userId,
        isDeleted: false,
        invitedUserId: {
          [Op.ne]: null
        }
      },
      raw: true
    });
    return records.map(({ invitedUserId: userId }) => userId);
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_GET_INVITED', statusCode: 500 });
  }
};

export const haveInvite = async ({ userId, externalEmail }) => {
  try {
    return await Invite.count({
      where: {
        userId,
        externalEmail,
        isDeleted: false
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_GET_COUNT', statusCode: 500 });
  }
};

export const create = async ({ userId, externalEmail }) => {
  try {
    const haveUser = await usersLib.haveUserByEmail(externalEmail);
    if (haveUser) {
      throw new BallotError({ message: 'User exists', id: 'USER_EXISTS', statusCode: 400 });
    }
    return await Invite.create({
      userId,
      externalEmail,
      token: hashGen.sha256().update(`${externalEmail}${new Date().getTime()}`).digest('hex')
    }, {
      where: {
        externalEmail: {
          [Op.ne]: externalEmail
        }
      }
    });
  } catch (e) {
    throw e instanceof BallotError ? e : new BallotError({ message: e, id: 'INVITE_CREATE', statusCode: 500 });
  }
};

export const accept = async ({ token, userId }) => {
  try {
    const [ affectedRows ] = await Invite.update({
        invitedUserId: userId
      }, {
        where: {
          token,
          isDeleted: false,
          invitedUserId: null,
          createdAt: {
            [Op.gte]: moment().subtract(expiryPeriodInDays, 'days').toDate()
          }
        }
      }
    );
    if (!affectedRows) {
      throw new BallotError({ message: 'Invalid/expired invite', id: 'INVITE_EXPIRED', statusCode: 403 });
    }
  } catch (e) {
    throw e instanceof BallotError ? e : new BallotError({ message: e, id: 'INVITE_ACCEPT', statusCode: 400 });
  }
};

export const remove = async ({ inviteId, userId }) => {
  try {
    await Invite.update({
      isDeleted: true
    }, {
      where: {
        userId,
        id: inviteId,
        invitedUserId: null
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_DELETE', statusCode: 400 });
  }
};

export const getInvite = async ({ invitedUserId, token }) => {
  try {
    return await Invite.findOne({
      where: {
        token,
        invitedUserId
      },
      raw: true
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_IS_VALID', statusCode: 400 });
  }
};

export const removeAll = async (userId) => {
  try {
    return await Invite.destroy({
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'INVITE_DELETE_ALL', statusCode: 400 });
  }
};