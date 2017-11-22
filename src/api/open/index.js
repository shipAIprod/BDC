import express from 'express';
import controller from './controller';

const router = express.Router();

router.get('/poll', controller.authoriseWithToken, controller.getPollDetails,
  controller.getPollAnalytics, controller.responseHandlerForPoll);

router.get('/pollList', controller.authoriseWithToken, controller.getPollList,
  controller.responseHandlerForPollList);

router.get('/feedback', controller.authoriseWithToken, controller.getFeedback,
  controller.responseHandlerForFeedback);

router.put('/feedback/star', controller.authoriseWithToken, controller.starFeedback,
  controller.responseHandlerForStarFeedback);


module.exports = router;
