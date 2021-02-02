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

export const getInboundPhoneNumbers = (data) => {
  return data
    .filter(({ field1 }) => field1 && !isNaN(Number(field1)))
    .map(({ field1 }) => field1);
};

export const getUserHeaderImages = async (userId) => {
  try {
    const assets = await Asset.findAll({
      where: { type: 'headerImage' },
      include: [{
        model: User,
        where: { userId }
      }],
      raw: true
    });
    return assets.map((bg) => {
      const { hidden, id, label, type, uri } = bg;
      return { hidden, id, label, type, uri, owner: 'user', value: label };
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_HEADER_IMAGES',
      statusCode: 500
    });
  }
};
