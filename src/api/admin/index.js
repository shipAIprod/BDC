import express from 'express';
import * as controller from './userAccount';
import accountService from '../migrate/account';
import pollService from '../migrate/poll';
import create from '../poll/create';
import update from '../poll/update';
import pollList from '../poll/list';
import pollListService from '../open/controller';
import addKeyword from '../../controllers/poll/DDB/addPollKeyword';
import removeKeyword from '../../controllers/poll/DDB/removePollKeyword';
import getKeyLetter from '../../controllers/poll/DDB/getKeyLetter';
import * as permissionApi from '../permissions';
import assetApi from '../assets';
import * as userApi from '../users';

const router = express.Router();

router.use(
  permissionApi.isAdmin
);
router.get('/search', controller.getSearchPage);
router.get('/migration', controller.getMigrationPage);
router.get('/user', controller.getUserByEmail);
router.post('/controls/:operation', controller.singleOperation);
router.post('/controls', controller.updateUserData());
router.get('/user/endpoint/voters', controller.getVotersInfo);
router.post('/notifyUsers', controller.notifyUsers);

router.use('/messagingService', require('../messagingService'));

router.get('/users/:groupName', accountService.getAll);
router.post('/account', accountService.create);
router.post('/poll',
  pollService.addUserId,
  create.prepareData,
  create.isQuestionMissing,
  create.createPoll(),
  pollService.outputSuccess
);
router.get('/poll', pollService.getPollsByQuestion);
router.delete('/:userId/poll', pollService.addUserId, update.remove);
router.get('/poll/list/:userId', pollService.addUserId, pollList, pollListService.responseHandlerForPollList);
router.post('/keyword', addKeyword);
router.delete('/keyword', removeKeyword);
router.get('/keyword/:userId', getKeyLetter);

router.param('userId',
  userApi.attachToRequest
);
router.post('/inboundPhoneNumbers/:userId',
  assetApi.readCSVContent,
  userApi.addInboundVoters
);
router.param('phoneNumber', userApi.attachVoter);
router.delete('/:userId/inboundPhoneNumber/:phoneNumber',
  userApi.allowedToRemoveVoter,
  userApi.removeInboundVoter
)

module.exports = router;
