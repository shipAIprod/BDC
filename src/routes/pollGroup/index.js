import { Router } from 'express';
import { body as checkBody } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as api from '../../api/pollGroup';

const router = Router();
const validationSteps = [
  checkBody('badgeImage').optional({checkFalsy: true}).isURL(),
  checkBody('label').isString(),
  checkBody('pollIds').isArray({ min: 1 }),
  checkBody('groupResults').isBoolean().toBoolean(),
  checkBody('groupArticles').isBoolean().toBoolean(),
  checkBody('timingContext').isIn(['poll', 'group']),
  checkBody('leaderboardEnabled').isBoolean().toBoolean(),
  checkBody('scoring').isString().isIn(['none', 'points', 'pointsAndTiming']),
  handleValidationErrors
];

router.param('id', api.attachToRequest);

// @todo: add pagination (future)
router.get('/all', api.getAll);
router.get('/search', api.findByLabel);
router.get('/qr-code/', api.qr.getQRCode);
router.get('/:id', api.getOne);

router.post('/',
  ...validationSteps,
  api.create
);

router.put('/:id',
  ...validationSteps,
  api.update
);

router.delete('/:id', api.remove);

module.exports = router;
