import express from 'express';

import * as controller from './controller';

const router = express.Router();

router.get('/all/:userId', controller.getAllQA);
router.get('/starred/:userId', controller.getStarredQA);

module.exports = router;
