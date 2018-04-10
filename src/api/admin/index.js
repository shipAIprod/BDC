import express from 'express';

import * as controller from './admin';

const router = express.Router();

router.use(controller.isAdmin);
router.get('/search', controller.getSearchPage);
router.get('/user', controller.getUserByEmail);
router.post('/controls', controller.updateUserData());

module.exports = router;
