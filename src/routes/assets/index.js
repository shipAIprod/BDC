import express from 'express';
import assetApi from '../../api/assets';

const router = express.Router();

router.param('assetId', assetApi.attachToRequest);

router.get('/image/:type/all',
  assetApi.getUserImages
);

router.post('/image/:type',
  assetApi.checkType,
  assetApi.uploadFromFormData,
  assetApi.associate,
  assetApi.getMetaData
);

router.put('/image/:type',
  assetApi.checkType,
  assetApi.uploadFromFormData,
  assetApi.replace,
  assetApi.getMetaData
);

router.put('/:type/select/clear',
  assetApi.clearSelected
);

router.put('/:type/select/:assetId',
  assetApi.select
);

router.delete('/:assetId',
  assetApi.remove,
  assetApi.removeFromPolls
);

module.exports = router;
