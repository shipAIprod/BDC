import express from 'express';
import controller from './controller';
import twitterController from '../twitter/controller';
import * as userApi from '../users';
import * as featureApi from '../features';
import * as pollApi from '../poll';

const router = express.Router();

router.post('/poll',
  controller.authoriseWithToken,
  controller.formReqForPollCreation,
  pollApi.create.createPoll,
  twitterController.tweet());

router.put('/poll/stop',
  controller.authoriseWithToken,
  controller.stopPoll,
  controller.responseHandlerForStopPoll);

router.get('/poll/list',
  controller.authoriseWithToken,
  controller.getPollList,
  controller.responseHandlerForPollList);

router.get('/poll/:pollId',
  controller.authoriseWithToken,
  controller.getPollDetails,
  controller.getPollAnalytics,
  controller.responseHandlerForPoll);

router.get('/feedback',
  controller.authoriseWithToken,
  controller.getFeedback,
  controller.responseHandlerForFeedback);

router.put('/feedback/star',
  controller.authoriseWithToken,
  controller.starFeedback,
  controller.responseHandlerForStarFeedback);

router.param('userId', userApi.attachToRequest);

router.get('/user/:userId/features',
  userApi.getFeatures,
  featureApi.toJSON
);

if (process.env.NODE_ENV !== 'prod') {
  router.post('/log', controller.log);
}

module.exports = router;
