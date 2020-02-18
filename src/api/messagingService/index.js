import express from 'express';
import * as messagingService from '../admin/messagingService';

const router = express.Router();

router.post('/', messagingService.createMessagingServiceWithPhoneNumbers);
router.get('/', messagingService.getMessagingService);
router.delete('/:serviceSid', messagingService.removeMessagingService);
router.delete('/:serviceSid/phoneNumber/:phoneSid', messagingService.deletePhoneNumber);
router.post('/phoneNumbers', messagingService.addPhoneNumbers);

module.exports = router;
