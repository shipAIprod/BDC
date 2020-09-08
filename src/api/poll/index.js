import express from 'express';
import expressJwt from 'express-jwt';
import config from '../../config/environment';

import create from './create';
import editPoll from './edit';
import details from './details';
import analytics from './analytics';
import pollList from './list';
import pollListPublic from './listPublic';
import pollPagePublic from './pagePublic';

import getPollTotalCount from './totalCount';
import pollsPageLength from './pollsPageLength';
import VotePercentages from './votePercentages';
import update from './update';
import active from './active';
import nextPoll from './next';
import twitterController from '../twitter/controller';
import responseController from '../../controllers/responseLimit';
import pollReport from './report';
import { getQRCode } from './qr-code';
import { getCountries, requestPhoneNumber } from './phone';
import getVoters from './voters';
import * as userApi from '../users';
import userToken from '../userToken';

const router = express.Router();

router.post('/', create.prepareData, responseController.checkResponseLimit(), create.createPoll(), create.successHandler);
router.put('/', editPoll());
router.get('/analytics/:id', analytics);
router.get('/list', pollList);
router.get('/list/public/:page?', pollListPublic);
router.get('/list/public/single/:pollText', pollPagePublic);
router.get('/total', getPollTotalCount);
router.get('/pageLength', pollsPageLength.get);
router.put('/pageLength', pollsPageLength.update);
router.get('/vote/percentages', VotePercentages.getVotePercentages);
router.get('/details/:id', details);
router.put('/stop', update.stop);
router.put('/position', update.position);
router.put('/stopL', update.stopUsingLink);
router.put('/activate', update.activate(), update.returnActivationResult);
router.put('/activateL', update.activateUsingLink());
router.put('/activateWeb', update.activateWeb);
router.get('/hasActive', active.hasActivePoll);
router.get('/:accountName/active', active.getActivePollByAccountName);
router.get('/:accountName/activePollId', active.getActivePollIdByAccountName);
router.get('/activePoll', active.getActivePollByUserId);
router.get('/active', active.hasActivePoll);
router.get('/next', nextPoll.getLatestPollQuestions);
router.get('/countries', getCountries);
router.get('/request-phone', requestPhoneNumber);
router.get('/latest', active.getLatestPoll);
router.get('/data', active.getWebPollByPollId); // TODO: That needs to be tokenized
router.get('/:pollId', active.getWebPollByPollId); // TODO: That needs to be tokenized
router.delete('/', update.remove);
router.put('/reset', update.reset);
router.put('/reset/all', update.resetAll);
router.post('/scheduled/start',
  update.isScheduledPollAuthTokenValid,
  userApi.attachToObject,
  update.activate(),
  twitterController.prepareData,
  twitterController.tweet()
);
router.post('/scheduled/stop',
  update.isScheduledPollAuthTokenValid,
  userApi.attachToObject,
  update.stop
);
router.get('/scheduled/report/:period', pollReport.isAuthTokenValid, pollReport.getReport);
router.get('/qr-code/:eventCode', getQRCode);
router.get('/:pollId/voters', getVoters);

router.put('/activateS', update.checkSocketRoom, update.start());
router.put('/stopS', update.checkSocketRoom, update.stop);
router.put('/resetS', update.checkSocketRoom, update.resetAll);
router.put('/property', update.allowedToUpdate, update.setProperty);

router.use(expressJwt({
  secret: config.jwt.secret,
  requestProperty: 'token',
  credentialsRequired: false,
  getToken: userToken.get
}));

router.use(userToken.attachToRequest);
router.get('/t/activePoll', active.getActivePollByUserId);

module.exports = router;
