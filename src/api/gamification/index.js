import express from 'express';
import modify from './modify';

const router = express.Router();

router.get('/settings', modify.getSettings);
router.put('/enable', modify.enable);

router.put('/auth',
  modify.updateAuthSettings
);
router.put('/logo',
  modify.updateLogo
);
router.put('/pollGroups',
  modify.updateAttachedPollGroups
);

module.exports = router;
