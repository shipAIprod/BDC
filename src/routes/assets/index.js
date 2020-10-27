import express from 'express';
import assetApi from '../../api/assets';

const router = express.Router();

router.post('/image/:type',
  assetApi.uploadFromFormData,
  assetApi.associate,
  assetApi.getMetaData
);
router.delete('/image',
  assetApi.remove
);
router.delete(
  '/stay-tuned-template',
  assetApi.removeStayTunedBackgroundFromPolls
);

module.exports = router;
