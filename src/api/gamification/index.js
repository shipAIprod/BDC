import express from 'express';
import get from './get';
import modify from './modify';

const router = express.Router();

router.get('/settings', modify.getSettings);
router.put('/enable', modify.enable);

//router.use(get.hasGamifyEnabled);

router.put('/leaderboard/enable',
  modify.leaderboardEnable
);
router.put('/auth',
  modify.updateAuthSettings
);
router.put('/scoring',
  modify.updateScoringAlgorithm
);
router.put('/logo',
  modify.updateLogo
);
router.put('/pollGroups',
  modify.updateAttachedPollGroups
);

module.exports = router;
