import { Op } from 'sequelize';
import AWS from 'aws-sdk';

import Asset from '../../models/asset';
import UserAsset from '../../models/user_asset';
import User from '../../models/user';
import Group from '../../models/group';
import BallotError from '../errors/BallotError';

AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: 'us-east-1'
});

const bucketsByType = {
  optionImage: 'ballot-upload',
  tweetImage: 'ballot-upload',
  logo: 'ballot-upload',
  'stay-tuned': 'static.excitem.com',
  background: 'static.excitem.com',
};

const s3 = new AWS.S3();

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
    const res = await UserAsset.destroy({
      where: {
        assetId: +assetId,
        userId: +userId,
      }
    });

    if (res) {
      return await Asset.destroy({
        where: {
          id: assetId
        }
      });
    }
  } catch (err) {
    throw new BallotError({ message: err, id: 'REMOVE_ASSET', statusCode: 500 });
  }
};

export const getInboundPhoneNumbers = (data) => {
  return data
    .filter(({ field1 }) => field1 && !isNaN(Number(field1)))
    .map(({ field1 }) => field1);
};

/**
 * Get bucket name by assetType
 * @param {string} assetType
 * @returns {string}
 */
const getBucketByAssetType = (assetType) => bucketsByType[assetType];

/**
 * Delete asset from bucket
 * @param {string} key
 * @param {string} assetType
 * @returns {Promise}
 */
export const removeAssetFromBucket = (key, assetType) =>
  s3.deleteObject({
    Key: key,
    Bucket: getBucketByAssetType(assetType)
  }).promise();