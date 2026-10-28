import express from 'express';

import * as responseLimitApi from '../responseLimit';
import * as permissionApi from '../permissions';

const router = express.Router();

router.get('/insert/limits', responseLimitApi.insertResponseLimitsForExistingUsers);
// Data-migration job: admins only (same check as src/api/admin/index.js).
router.get('/migrate/plan', permissionApi.isAdmin, responseLimitApi.migrateUserPlanData);
router.get('/', responseLimitApi.getResponseCount);

module.exports = router;
