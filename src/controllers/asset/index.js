import Asset from '../../models/asset';
import UserAsset from '../../models/user_asset';

const s3Path = 's3.amazonaws.com/';

export const addToMyAssets = ({assetId, userId}, cb) => {
  UserAsset.create({
    assetId,
    userId
  })
  .then(() => {
    cb();
  })
  .catch((err) => {
    cb(err);
  });
};

export const remove = ({assetId, userId}, cb) => {
  UserAsset.destroy({
    where: {
      assetId,
      userId,
    }
  })
  .then(() => {
    cb();
  })
  .catch((err) => {
    cb(err);
  });
};

export const newAsset = ({uri, type, label, bucketKey}, cb) => {
  uri = uri.replace(s3Path, '');
  Asset.create({
    uri,
    type,
    label,
    bucketKey,
    hidden: true,
  })
  .then((asset) => {
    cb(null, asset.id);
  })
  .catch((err) => {
    cb(err);
  });
};