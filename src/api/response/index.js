import express from 'express';

import * as responseLimitApi from '../responseLimit';

const router = express.Router();

router.get('/insert/limits', responseLimitApi.insertResponseLimitsForExistingUsers);
router.get('/', responseLimitApi.getResponseCount);

module.exports = router;
