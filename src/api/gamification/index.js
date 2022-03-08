import express from 'express';
import modify from './modify';

const router = express.Router();

router.get('/settings', modify.getSettings);
router.put('/enable', modify.enable);
router.put('/leaderboard/enable', modify.leaderboardEnable);
router.put('/auth', modify.updateAuthSettings);

module.exports = router;
