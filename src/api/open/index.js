import express from 'express';
import controller from './controller';

const router = express.Router();

router.post('/poll', controller.authoriseWithToken, controller.createPoll,
  controller.getPollAnalytics, controller.responseHandlerForCreatePoll);

router.get('/poll', con troller.authoriseWithToken, controller.getPollDetails,
  controller.getPollAnalytics, controller.responseHandlerForPoll);

router.get('/pollList', controller.authoriseWithToken, controller.getPollList,
  controller.responseHandlerForPollList);

router.get('/feedback', controller.authoriseWithToken, controller.getFeedback,
  controller.responseHandlerForFeedback);


module.exports = router;
