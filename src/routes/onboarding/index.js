import express from 'express';
import * as onboardingApi from '../../api/onboarding';

const router = express.Router();

// GET /api/v1/onboarding/options - Get onboarding options
router.get('/options', onboardingApi.getOptions);

// POST /api/v1/onboarding - Create or update onboarding data
router.post('/', onboardingApi.save);

export default router;

