import express from 'express';
import * as controller from './userAccount';
import accountService from '../migrate/account';
import pollService from '../migrate/poll';
import * as openApi from '../open';
import * as permissionApi from '../permissions';
import * as userApi from '../users';
import * as pollApi from '../poll';
import * as pollLib from '../../lib/poll';
import gamificationModify from '../gamification/modify';
import getListPhoneNumbers from '../../controllers/twilio/getListPhoneNumbers';

const router = express.Router();

router.use(permissionApi.isAdmin);
router.get('/search', controller.getSearchPage);
router.get('/migration', controller.getMigrationPage);
router.get('/user/:email', controller.getUserByEmail);
router.post('/controls/:operation', controller.singleOperation);
router.post('/controls', controller.updateUserData());
router.get('/user/endpoint/voters', controller.getVotersInfo);
router.post('/notifyUsers', controller.notifyUsers);
router.get('/appsumo/users', controller.getAllAppSumoUsers);
router.get('/listPhoneNumbers', getListPhoneNumbers);

router.use('/messagingService', require('../messagingService'));

router.get('/users/:groupName', accountService.getAll);
router.post('/account', accountService.create);
router.post(
  '/poll',
  pollService.addUserId,
  pollApi.create.prepareData,
  pollApi.create.isQuestionMissing,
  pollApi.create.createPoll,
  pollService.outputSuccess
);
router.get('/poll', pollService.getPollsByQuestion);
router.delete('/:userId/poll', pollService.addUserId, pollApi.update.remove);
router.get(
  '/poll/list/:userId',
  pollService.addUserId,
  pollApi.list.getPollList,
  openApi.responseHandlerForPollList
);
router.post('/keyword', pollLib.ddb.addPollKeyword);
router.delete('/keyword', pollLib.ddb.removePollKeyword);
router.get('/keyword/:userId', pollLib.ddb.getKeyLetter);

router.param('userId', userApi.attachToRequest);
router.use(
  ['/:userId/inboundPhoneNumber', '/:userId/inboundPhoneNumbers'],
  require('./inboundPhoneNumbers')
);
router.post('/pollGroup/adEmbed',
  gamificationModify.updateAdEmbed
);

module.exports = router;
