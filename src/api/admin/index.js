import express from 'express';
import * as controller from './userAccount';
import accountService from '../migrate/account';
import pollService from '../migrate/poll';
import pollListService from '../open/controller';
import addKeyword from '../../controllers/poll/DDB/addPollKeyword';
import removeKeyword from '../../controllers/poll/DDB/removePollKeyword';
import getKeyLetter from '../../controllers/poll/DDB/getKeyLetter';
import * as permissionApi from '../permissions';
import * as userApi from '../users';
import * as pollApi from '../poll/index';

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
router.get('/appsumo/users', controller.getAllAppSumoUsers);

router.use('/messagingService', require('../messagingService'));

router.get('/users/:groupName', accountService.getAll);
router.post('/account', accountService.create);
router.post('/poll',
  pollService.addUserId,
  pollApi.create.prepareData,
  pollApi.create.isQuestionMissing,
  pollApi.create.createPoll,
  pollService.outputSuccess
);
router.get('/poll', pollService.getPollsByQuestion);
router.delete('/:userId/poll', pollService.addUserId, pollApi.update.remove);
router.get('/poll/list/:userId',
  pollService.addUserId,
  pollApi.list.getPollList,
  pollListService.responseHandlerForPollList
);
router.post('/keyword', addKeyword);
router.delete('/keyword', removeKeyword);
router.get('/keyword/:userId', getKeyLetter);

router.param('userId',
  userApi.attachToRequest
);
router.use(['/:userId/inboundPhoneNumber', '/:userId/inboundPhoneNumbers'],
  require('./inboundPhoneNumbers')
);

module.exports = router;
