import express from 'express';

import * as responseLimitApi from '../responseLimit';

const router = express.Router();

router.get('/insert/limits', responseLimitApi.insertResponseLimitsForExistingUsers);
router.get('/migrate/plan', responseLimitApi.migrateUserPlanData);
router.get('/', responseLimitApi.getResponseCount);

module.exports = router;
