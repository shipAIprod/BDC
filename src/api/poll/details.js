import { param as paramValidator } from 'express-validator';
import * as pollLib from '../../lib/poll';

export const getPollFromRDS = [
  paramValidator('params').isNumeric('id'),
  async (req, res, next) => {
    try {
      const poll = await pollLib.get.byIdAndUserId(req.params.id, req.user.id);
      res.send(poll);
    } catch (err) {
      next(err);
    }
  }
];
