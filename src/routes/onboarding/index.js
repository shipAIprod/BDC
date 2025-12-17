import express from 'express';
import * as onboardingApi from '../../api/onboarding';

const router = express.Router();

// POST /api/v1/onboarding - Create or update onboarding data
router.post('/', onboardingApi.save);

// GET /api/v1/onboarding - Get onboarding data for current user
router.get('/', onboardingApi.get);

export default router;

