import express from 'express';
import twitterController from '../../api/twitter/controller';
import * as userApi from '../../api/users';
import * as featureApi from '../../api/features';
import * as pollApi from '../../api/poll';
import * as openApi from '../../api/open';

const router = express.Router();

router.post(
  '/poll',
  openApi.authoriseWithToken,
  openApi.formReqForPollCreation,
  pollApi.create.createPoll,
  twitterController.tweet(),
);

router.put(
  '/poll/stop',
  openApi.authoriseWithToken,
  openApi.stopPoll,
  openApi.responseHandlerForStopPoll,
);

router.get(
  '/poll/list',
  openApi.authoriseWithToken,
  openApi.getPollList,
  openApi.responseHandlerForPollList,
);

router.get(
  '/poll/:pollId',
  openApi.authoriseWithToken,
  openApi.getPollDetails,
  openApi.getPollAnalytics,
  openApi.responseHandlerForPoll,
);

router.get(
  '/feedback',
  openApi.authoriseWithToken,
  openApi.getFeedback,
  openApi.responseHandlerForFeedback,
);

router.put(
  '/feedback/star',
  openApi.authoriseWithToken,
  openApi.starFeedback,
  openApi.responseHandlerForStarFeedback,
);

router.param('userId', userApi.attachToRequest);

router.get('/user/:userId/features', userApi.getFeatures, featureApi.toJSON);

if (process.env.NODE_ENV !== 'prod') {
  router.post('/log', openApi.log);
}

export default router;
