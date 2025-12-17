import { body as checkBody } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import Onboarding from '../../models/onboarding';
import User from '../../models/user';

/**
 * Create or update onboarding data for the authenticated user
 * POST /api/v1/onboarding
 */
export const save = [
  checkBody('industry').isString().not().isEmpty().withMessage('industry is required'),
  checkBody('useCases').optional().isArray(),
  checkBody('goals').optional().isArray(),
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

      // Find existing onboarding or create new one
      const [onboarding, created] = await Onboarding.findOrCreate({
        where: { userId },
        defaults: {
          userId,
          industry,
          useCases: useCases || null,
          goals: goals || null,
          completedAt: new Date(),
        },
      });

      // If onboarding already exists, update it
      if (!created) {
        onboarding.industry = industry;
        onboarding.useCases = useCases || null;
        onboarding.goals = goals || null;
        onboarding.completedAt = new Date();
        await onboarding.save();
      }

      // Update user's onboarding_completed flag
      await User.update(
        { onboardingCompleted: true },
        { where: { id: userId } }
      );

      // Return clean JSON response
      res.json({
        id: onboarding.id,
        userId: onboarding.userId,
        industry: onboarding.industry,
        useCases: onboarding.useCases,
        goals: onboarding.goals,
        completedAt: onboarding.completedAt,
        completed: !!onboarding.completedAt,
      });
    } catch (err) {
      next(err);
    }
  },
];

/**
 * Get onboarding data for the authenticated user
 * GET /api/v1/onboarding
 */
export const get = async (req, res, next) => {
  try {
    const { user } = req;
    
    if (!user || !user.id) {
      throw new BallotError({
        message: 'User not authenticated',
        id: 'ONBOARDING_UNAUTHORIZED',
        statusCode: 401,
      });
    }

    const userId = user.id;
    const onboarding = await Onboarding.findOne({
      where: { userId },
    });

    if (!onboarding) {
      return res.json({
        completed: false,
      });
    }

    res.json({
      id: onboarding.id,
      userId: onboarding.userId,
      industry: onboarding.industry,
      useCases: onboarding.useCases,
      goals: onboarding.goals,
      completedAt: onboarding.completedAt,
      completed: !!onboarding.completedAt,
    });
  } catch (err) {
    next(err);
  }
};

