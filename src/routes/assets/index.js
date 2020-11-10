import express from 'express';
import assetApi from '../../api/assets';

const router = express.Router();

router.post('/image/:type',
  assetApi.checkType,
  assetApi.uploadFromFormData,
  assetApi.associate,
  assetApi.getMetaData
);
router.delete('/image',
  assetApi.remove
);

module.exports = router;
