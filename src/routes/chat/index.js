import express from 'express';
import * as chatApi from '../../api/chat';
import assetApi from '../../api/assets';

const router = express.Router();

router.param('guestId', chatApi.attachGuest);

router.post('/channel',
  assetApi.uploadImageToBucket(process.env.CHAT_S3_BUCKET).single('avatar'),
  chatApi.createChannel
);
router.delete('/channel/:channelId',
  chatApi.removeChannel
);
router.delete('/messages',
  chatApi.checkOwner,
  chatApi.resetMessages
);
router.delete('/guest/:guestId',
  chatApi.checkGuestOwner,
  chatApi.removeGuest
);
router.get('/guest/:guestId/code',
  chatApi.checkGuestOwner,
  chatApi.getCode
);
router.delete('/channel/:channelId/message/:id',
  chatApi.checkOwner,
  chatApi.removeMessage
);
router.post('/sponsor',
  assetApi.uploadImageToBucket(process.env.CHAT_S3_BUCKET).single('avatar'),
  chatApi.createSponsor
);

module.exports = router;
