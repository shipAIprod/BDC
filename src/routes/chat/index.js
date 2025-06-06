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
  async (req, res, next) => {
    console.log('Starting guest creation process');
    try {
      // Handle file upload
      await new Promise((resolve, reject) => {
        assetApi.uploadImageToBucket(process.env.CHAT_S3_BUCKET).single('avatar')(req, res, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      console.log('File upload completed');

      // Check email uniqueness
      await new Promise((resolve, reject) => {
        chatApi.isEmailUnique(req, res, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      console.log('Email uniqueness check completed');

      // Check external ID uniqueness
      await new Promise((resolve, reject) => {
        chatApi.isExternalIdUnique(req, res, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      console.log('External ID uniqueness check completed');

      // Create user
      await new Promise((resolve, reject) => {
        chatApi.createUser(req, res, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      console.log('User creation completed');

      // If we get here, everything succeeded
      if (!res.headersSent) {
        res.status(200).json({
          success: true,
          message: 'Guest created successfully',
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error in guest creation:', error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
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
