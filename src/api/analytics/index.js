import express from 'express';

import getPollVoteAnalytics from './voteAnalytics';
import checkOwnership from '../poll/checkOwnership';

const router = express.Router();

router.get('/votes/:pollId', checkOwnership, getPollVoteAnalytics);

module.exports = router;
