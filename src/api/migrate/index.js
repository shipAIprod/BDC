import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);

module.exports = router;
