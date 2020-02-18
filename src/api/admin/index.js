import express from 'express';

import * as controller from './userAccount';
import * as remove from './deleteUser';

const router = express.Router();

router.use(controller.isAdmin);
router.get('/search', controller.getSearchPage);
router.get('/user', controller.getUserByEmail);
router.post('/controls/:operation', controller.singleOperation);
router.post('/controls', controller.updateUserData());
router.delete('/user/:userId', remove.deleteUserInfo);
router.get('/user/endpoint/voters', controller.getVotersInfo);
router.post('/notifyUsers', controller.notifyUsers);

router.use('/messagingService', require('../messagingService'));

module.exports = router;
