import express from 'express';

import * as controller from './userAccount';
import * as remove from './deleteUser';
import * as messagingService from "../../controllers/twilio/messagingService";

const router = express.Router();

router.use(controller.isAdmin);
router.get('/search', controller.getSearchPage);
router.get('/user', controller.getUserByEmail);
router.post('/controls/:operation', controller.singleOperation);
router.post('/controls', controller.updateUserData());
router.delete('/user/:userId', remove.deleteUserInfo);
router.post('/notifyUsers', controller.notifyUsers);

router.post('/messagingService', messagingService.createMessagingServiceWithPhoneNumbers);
router.get('/messagingService', messagingService.getMessagingService);
router.delete('/messagingService', messagingService.removeMessagingService);
router.delete('/messagingService/phoneNumber', messagingService.deletePhoneNumber);
router.post('/messagingService/phoneNumbers', messagingService.addPhoneNumbers);

module.exports = router;
