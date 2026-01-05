import express from 'express';
import * as onboardingApi from '../../api/onboarding';

const router = express.Router();

// GET /api/v1/onboarding/options - Get onboarding options
router.get('/options', onboardingApi.getOptions);

// GET /api/v1/onboarding - Get onboarding data for authenticated user
router.get('/', onboardingApi.get);

// POST /api/v1/onboarding - Create or update onboarding data
router.post('/', onboardingApi.save);

// PUT /api/v1/onboarding/industry - Update industry only
router.put('/industry', onboardingApi.updateIndustry);

export default router;

