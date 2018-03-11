import express from 'express';

import * as controller from './admin';

const router = express.Router();

router.get('/search', controller.getSearchPage);
router.use(controller.checkIsAdmin);
router.get('/user', controller.getUserByEmail);
// router.get('/controls', controller.getControlsPage);

module.exports = router;
