import express from 'express';
import * as authentication from './authentication';
import controller from './controller';

const router = express.Router();

router.get('/authenticate', authentication.authenticate());
router.get('/confirm', authentication.confirm());
router.get('/tweets', controller.tweets());
router.put('/reset', authentication.reset);
router.post('/', controller.prepareData, controller.tweet());
router.get('/:userId/:postId/html/votes', controller.getVotesFromTwitterPoll);

module.exports = router;
