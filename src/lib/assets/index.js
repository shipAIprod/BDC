import { Op } from 'sequelize';
import Asset from '../../models/asset';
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
