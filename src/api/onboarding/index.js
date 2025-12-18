import { body as checkBody } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import * as onboardingController from '../../controllers/onboarding';

/**
 * Create or update onboarding data for the authenticated user
 * POST /api/v1/onboarding
 */
export const save = [
  checkBody('industry')
    .isString()
    .not()
    .isEmpty()
    .withMessage('industry is required'),
  checkBody('useCases')
    .optional({ nullable: true, checkFalsy: false })
    .custom((value) => {
      if (value === null || value === undefined) {
        return true;
      }
      return Array.isArray(value);
    })
    .withMessage('useCases must be an array or null'),
  checkBody('goals')
    .optional({ nullable: true, checkFalsy: false })
    .custom((value) => {
      if (value === null || value === undefined) {
        return true;
      }
      return Array.isArray(value);
    })
    .withMessage('goals must be an array or null'),

  handleValidationErrors,

  async (req, res, next) => {
    try {
      const { user } = req;

      if (!user || !user.id) {
        throw new BallotError({
          message: 'User not authenticated',
          id: 'ONBOARDING_UNAUTHORIZED',
          statusCode: 401,
        });
      }

      const { industry, useCases, goals } = req.body;
      const userId = user.id;

      const result = await onboardingController.save(userId, {
        industry,
        useCases,
        goals,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  },
];


