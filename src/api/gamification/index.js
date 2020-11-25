import express from 'express';
import modify from './modify';
import * as pollsApi from '../polls';

const router = express.Router();

router.get('/polls/votes/csv', pollsApi.allPollsGamificationResultsCSV);
router.get('/settings', modify.getSettings);
router.put('/enable', modify.enable);
router.put('/leaderboard/enable', modify.leaderboardEnable);

module.exports = router;
