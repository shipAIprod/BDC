import hash from 'hash.js';
import { param as paramValidator } from 'express-validator';

import * as pollLib from '../../lib/poll';

export const getReport = [
  paramValidator('period').isIn(['week', 'month']),
  async (req, res, next) => {
    try {
      const { period } = req.params;
      const polls = await pollLib.report.sendReport(period);

      res.json(polls);
    } catch (err) {
      next(err);
    }
  }
];

export const isAuthTokenValid = (req, res, next) => {
  const token = hash.sha256().update(req.get('token')).digest('hex');
  token === process.env.CRON_AUTH_TOKEN_HASH ? next() : res.sendStatus(401);
};
