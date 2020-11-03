import express from 'express';
import * as chatApi from '../../api/chat';

const router = express.Router();

router.post(['/channel', '/channels'],
  chatApi.createChannel
);
router.delete('/channel/:channelId',
  chatApi.removeChannel
);
router.delete('/messages',
  chatApi.resetMessages
);

module.exports = router;
