import BallotError from '../../lib/errors/BallotError';
import Asset from '../../models/asset';
import UserAsset from '../../models/user_asset';
import User from '../../models/user';

const s3Path = 's3.amazonaws.com/';

export const addToMyAssets = async ({ assetId, userId }) => {
  try {
    await UserAsset.create({
      assetId,
      userId
    });
  } catch (e) {
    throw new BallotError({
      id: 'ADD_TO_MY_ASSETS',
      message: e,
      statusCode: 500
    });
  }
};

export const remove = async ({ assetId, userId }) => {
  try {
    await UserAsset.destroy({
      where: {
        assetId,
        userId,
      }
    });
  } catch (e) {
    throw new BallotError({
      id: 'ASSET_REMOVE',
      message: e,
      statusCode: 500
    });
  }
};

export const findByType = async ({ userId, type }) => {
  try {
    return await Asset.findOne({
      where: {
        type
      },
      include: [{
        model: User,
        where: {
          userId
        }
      }]
    });
  } catch (e) {
    throw new BallotError({
      id: 'ASSET_UPDATE',
      message: e,
      statusCode: 500
    });
  }
};

export const update = async ({ id, uri, label, bucketKey }) => {
  try {
    await Asset.update({
      uri: uri.replace(s3Path, ''),
      label,
      bucketKey
    }, {
      where: {
        id
      }
    });
  } catch (e) {
    throw new BallotError({
      id: 'ASSET_UPDATE',
      message: e,
      statusCode: 500
    });
  }
};

export const replace = async ({ userId, type, uri, label, bucketKey }) => {
  try {
    const asset = await findByType({
      userId,
      type
    });
    if (asset) {
      asset.set({
        uri: uri.replace(s3Path, ''),
        label,
        bucketKey
      });
      await asset.save();
    } else {
      const {
        id
      } = await create({
        uri,
        type,
        label,
        bucketKey
      });
      await addToMyAssets({
        assetId: id,
        userId
      });
    }
  } catch (e) {
    throw new BallotError({
      id: 'ASSET_UPDATE',
      message: e,
      statusCode: 500
    });
  }
};

export const create = async ({ uri, type, label, bucketKey }) => {
  try {
    return await Asset.create({
      uri: uri.replace(s3Path, ''),
      type,
      label,
      bucketKey,
      hidden: true
    });
  } catch (e) {
    throw new BallotError({
      id: 'ASSET_CREATE',
      message: e,
      statusCode: 500
    });
  }
};