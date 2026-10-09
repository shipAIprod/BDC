import express from 'express';
import expressJwt from 'express-jwt';
import config from '../../config/environment';

import twitterController from '../../api/twitter/controller';
import * as pollApi from '../../api/poll';

const router = express.Router();

router.post('/', pollApi.create.createPoll);
router.put('/', pollApi.edit.editPoll);
router.get('/analytics/:id', pollApi.analytics.getAnalytics);
router.post('/engagements', pollApi.engagements.getEngagementData);
router.get('/engagements/stats', pollApi.engagements.getParticipantsStats);
router.get('/list', pollApi.list.getPollList);
router.get('/list/public/:page?', pollApi.listPublic.getPollListWithTemplate);
router.get('/list/public/single/:pollText', pollApi.pagePublic.getPublicPollPage);
router.get('/total', pollApi.totalCount.getPollTotalCount);
router.get('/pageLength', pollApi.pageLength.get);
router.put('/pageLength', pollApi.pageLength.update);
router.get('/vote/percentages', pollApi.votePercentages.getVotePercentages);
router.get('/details/:id', pollApi.details.getPollFromRDS);
router.put('/stop', pollApi.update.stop);
router.put('/position', pollApi.update.updatePollPosition);
router.put('/stopL', pollApi.update.stopUsingLink);
router.put('/activate', pollApi.update.activatePoll, pollApi.update.returnActivationResult);
router.put('/activateL', pollApi.update.activateUsingLink);
router.put('/activateWeb', pollApi.update.activateWeb);
router.get('/hasActive', pollApi.active.hasActivePoll);
router.get('/:accountName/active', pollApi.active.getActivePollByAccountName);
router.get('/:accountName/activePollId', pollApi.active.getActivePollIdByAccountName);
router.get('/activePoll', pollApi.active.getActivePollByUserId);
router.get('/active', pollApi.active.hasActivePoll);
router.get('/next', pollApi.next.getLatestPollQuestions);
router.get('/countries', pollApi.phone.getCountries);
router.get('/request-phone', pollApi.phone.requestPhoneNumber);
router.get('/latest', pollApi.active.getLatestPoll);
router.get('/voters/:pollId', pollApi.voters.getVoters);
router.get('/data', pollApi.active.getWebPollByPollId); // TODO: That needs to be tokenized
router.get('/qr-code-vote', pollApi.qr.getQRCodeVote);
router.get('/:pollId', pollApi.active.getWebPollByPollId); // TODO: That needs to be tokenized
router.delete('/', pollApi.update.remove);
router.put('/reset', pollApi.update.reset);
router.put('/reset/all', pollApi.update.resetAll);
router.post(
  '/scheduled/start',
  pollApi.update.isScheduledPollAuthTokenValid,
  pollApi.user.attachToObject,
  pollApi.update.activatePoll,
  twitterController.prepareData,
  twitterController.tweet(),
);
router.post(
  '/scheduled/stop',
  pollApi.update.isScheduledPollAuthTokenValid,
  pollApi.user.attachToObject,
  pollApi.update.stop,
);
router.get('/scheduled/report/:period', pollApi.report.isAuthTokenValid, pollApi.report.getReport);
router.get(
  '/scheduled/daily-vote-summary',
  pollApi.dailyVoteSummary.isCronTokenValid,
  pollApi.dailyVoteSummary.run,
);
router.get('/qr-code/:eventCode', pollApi.qr.getQRCode);

router.put('/activateS', pollApi.update.checkSocketRoom, pollApi.update.start);
router.put('/stopS', pollApi.update.checkSocketRoom, pollApi.update.stop);
router.put('/resetS', pollApi.update.checkSocketRoom, pollApi.update.resetAll);
router.put('/property', pollApi.update.allowedToUpdate, pollApi.update.setProperty);

router.use(
  expressJwt({
    secret: config.jwt.secret,
    requestProperty: 'token',
    credentialsRequired: false,
    getToken: pollApi.userToken.get,
  }),
);

router.use(pollApi.userToken.attachToRequest);
router.get('/t/activePoll', pollApi.active.getActivePollByUserId);

export default router;
