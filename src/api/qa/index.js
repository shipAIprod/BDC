import express from 'express';

import * as controller from './controller';

const router = express.Router();

router.get('/all/:accountName', controller.getAllQA);
router.get('/starred/:accountName', controller.getStarredQA);

module.exports = router;
