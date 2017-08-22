import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);
// router.get('/', controller.getResponseCount());

module.exports = router;
