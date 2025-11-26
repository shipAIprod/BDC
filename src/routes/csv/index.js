import { Router } from 'express';
import { body as bodyValidator } from 'express-validator';

import * as csvApi from '../../api/csv';

const router = Router();

router.post(
  '/request',
  bodyValidator('email').isEmail(),
  bodyValidator('type').isIn(['POLL', 'AUDIENCE_QA', 'LEADERBOARD', 'RANKING']),
  bodyValidator('payload').exists(),
  csvApi.requestCSV,
);

export default router;
