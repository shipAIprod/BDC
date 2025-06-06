import express from 'express';
import * as chatApi from '../../api/chat';
import assetApi from '../../api/assets';

const router = express.Router();

router.param('guestId', chatApi.attachGuest);
router.param('channelId', chatApi.attachChannel);

router.use(chatApi.isChatFreeExpired);

router.post('/settings', chatApi.updateSettings);

router.post(
  '/channel',
  assetApi
    .uploadImageToBucket(process.env.CHAT_S3_BUCKET)
    .fields([{ name: 'avatar' }, { name: 'banner' }]),
  chatApi.createChannel,
);

router.put(
  '/channel/:channelId',
  assetApi
    .uploadImageToBucket(process.env.CHAT_S3_BUCKET)
    .fields([{ name: 'avatar' }, { name: 'banner' }]),
  chatApi.updateChannel,
);

router.delete('/channel/:channelId', chatApi.removeChannel);

router.delete('/channel/:channelId/message/:id', chatApi.checkOwner, chatApi.removeMessage);

router.post('/channel/:channelId/message/:id/action', chatApi.checkOwner, chatApi.createAction);

router.delete(
  '/channel/:channelId/message/:id/action/:actionId',
  chatApi.checkOwner,
  chatApi.removeAction,
);

router.get(
  '/channel/:channelId/messages/download',
  chatApi.attachChannelMessages,
  chatApi.attachUsers,
  chatApi.getChannelMessagesDownload,
);

router.delete('/messages', chatApi.checkOwner, chatApi.resetMessages);

router.delete('/guest', chatApi.attachUsers, chatApi.removeAllUsers);

router.post(
  '/guest',
  // assetApi.uploadImageToBucket(process.env.CHAT_S3_BUCKET).single('avatar'),
  async (req, res, next) => {
    try {
      await Promise.race([
        Promise.all([
          chatApi.isEmailUnique(req, res, next),
          chatApi.isExternalIdUnique(req, res, next),
          chatApi.createUser(req, res, next)
        ]),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), 10000)
        )
      ]);
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/guest/:guestId',
  chatApi.checkGuestOwner,
  assetApi.uploadImageToBucket(process.env.CHAT_S3_BUCKET).single('avatar'),
  chatApi.isEmailUnique,
  chatApi.isExternalIdUnique,
  chatApi.updateUser,
);

router.delete('/guest/:guestId', chatApi.checkGuestOwner, chatApi.removeUser);

export default router;
