import express from 'express';

import * as controller from './userAccount';
import * as remove from './deleteUser';

const router = express.Router();

router.use(controller.isAdmin);
router.get('/search', controller.getSearchPage);
router.get('/user', controller.getUserByEmail);
router.post('/controls', controller.updateUserData());
router.post('/controls/:operation', controller.singleOperation);
router.delete('/user/:userId', remove.deleteUserInfo);

module.exports = router;
