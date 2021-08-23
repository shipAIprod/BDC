import express from 'express';

import controller from '../../lib/responseLimit';

const router = express.Router();

router.get('/insert/limits', controller.insertResponseLimitsForExistingUsers);
router.get('/', controller.getResponseCount());

module.exports = router;
