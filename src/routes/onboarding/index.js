import express from 'express';
import * as onboardingApi from '../../api/onboarding';

const router = express.Router();

// POST /api/v1/onboarding - Create or update onboarding data
router.post('/', onboardingApi.save);

export default router;

