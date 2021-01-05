import { Op } from 'sequelize';
import Asset from '../../models/asset';
import UserAsset from '../../models/user_asset';
import User from '../../models/user';
import Group from '../../models/group';
import BallotError from '../errors/BallotError';

export const getPublicBackgrounds = () =>
  Asset.findAll({
    where: {
      type: 'background',
      hidden: false,
    },
    raw: true
  });

export const getUserBackgrounds = (userId) =>
  Asset.findAll({
    where: {
      type: 'background',
    },
    include: [{
      model: User,
      where: {
        userId,
      },
    }],
    raw: true
  });

export const getGroupBackgrounds = (groupIds) =>
  Asset.findAll({
    where: {
      type: 'background',
    },
    include: [{
      model: Group,
      where: {
        groupId: {
          [Op.in]: groupIds
        }
      }
    }],
    raw: true
  });

export const getUserStayTunedBackgrounds = (userId) =>
  Asset.findAll({
    where: { type: 'stay-tuned' },
    include: [{
      model: User,
      where: { userId }
    }],
    raw: true
  })
    .then((list) => list.map((bg) => {
      const { hidden, id, label, type, uri } = bg;
      return { hidden, id, label, type, uri, owner: 'user', value: label };
    }));

/**
 * Get asset by id
 * @param {Number} assetId
 * @returns {Promise<{id: Number, uri: String, type: String, label: String, hidden: Boolean}>}
 */
export const getById = async (assetId) => {
  try {
    return await Asset.findOne({
      where: { id: +assetId },
      raw: true
    });
  } catch (err) {
    throw new BallotError({ message: err, id: 'GET_ASSET_BY_ID', statusCode: 500 });
  }
};

/**
 * Remove asset by id and user id
 * @param {Number} assetId
 * @param {Number} userId
 * @returns {Promise}
 */
export const remove = async (assetId, userId) => {
  try {
    return await UserAsset.destroy({
      where: {
        assetId: +assetId,
        userId: +userId,
      }
    });
  } catch (err) {
    throw new BallotError({ message: err, id: 'REMOVE_ASSET', statusCode: 500 });
  }
};

export const getInboundPhoneNumbers = (data) => {
  return data
    .filter(({ field1 }) => field1 && !isNaN(Number(field1)))
    .map(({ field1 }) => field1);
};
