import express from 'express';
import * as chatApi from '../../api/chat';

const router = express.Router();

router.post('/channel',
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
