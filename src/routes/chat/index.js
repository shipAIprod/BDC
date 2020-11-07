import express from 'express';
import * as chatApi from '../../api/chat';
import * as assetApi from '../../api/assets';

const router = express.Router();

router.post('/channel',
  assetApi.uploadFromFormData,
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
