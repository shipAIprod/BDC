import { param as paramValidator } from 'express-validator';

import * as pollLib from '../../lib/poll';

export const getAnalytics = [
  paramValidator('id').isNumeric(),
  async (req, res, next) => {
    try {
      const analytics = await pollLib.get.pollAnalytics(req.params.id, req.query.type);
      res.json(analytics);
    } catch (err) {
      next(err);
    }
  }
];
