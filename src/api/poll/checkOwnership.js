import { param as paramValidator } from 'express-validator';

import BallotError from '../../lib/errors/BallotError';
import * as pollLib from '../../lib/poll';

export default [
  paramValidator('pollId').isNumeric(),
  async (req, res, next) => {
    try {
      const { pollId } = req.params;

      const userId = await pollLib.get.pollOwner(pollId);
      if (userId === req.user.id) {
        return next();
      }

      throw new BallotError({
        id: 'UNAUTHORIZED',
        message: 'Not authorized to access this poll',
        statusCode: 400
      });
    } catch (err) {
      next(err);
    }
  }
];
