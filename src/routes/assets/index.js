import express from 'express';
import assetApi from '../../api/assets';

const router = express.Router();

router.param('assetId', assetApi.attachToRequest);

router.post('/image/:type',
  assetApi.checkType,
  assetApi.uploadFromFormData,
  assetApi.associate,
  assetApi.getMetaData
);

router.delete('/:assetId',
  assetApi.remove,
  assetApi.removeFromPolls,
);

module.exports = router;
