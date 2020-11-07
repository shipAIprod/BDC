import express from 'express';
import * as chatApi from '../../api/chat';
import assetApi from '../../api/assets';

const router = express.Router();

router.post('/channel',
  assetApi.uploadImageToBucket(process.env.CHAT_S3_BUCKET),
  chatApi.createChannel
);
router.delete('/channel/:channelId',
  chatApi.removeChannel
);
router.delete('/messages',
  chatApi.checkOwner,
  chatApi.resetMessages
);

module.exports = router;
