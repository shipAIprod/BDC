import express from 'express';
import * as userApi from '../../api/users';
import * as permissionApi from '../../api/permissions';
import * as planApi from '../../api/plans';
import * as featureApi from '../../api/features';
import * as pollApi from '../../api/poll';
import chatRouter from '../chat';

const router = express.Router();

router.param('userId', userApi.attachToRequest);
router.get('/', userApi.index, userApi.toJSON);
router.post('/', userApi.create);
router.delete('/scheduled/:userId', userApi.isUserDeletionAuthTokenValid, userApi.remove);
router.get('/features', userApi.getUserFeatures);
router.put('/feature/property', userApi.setProperty);
router.post('/:userId/inboundVoters', userApi.addInboundVoters);
router.delete('/:userId/inboundVoters/all', userApi.removeAllInboundVoters);
router.delete(
  '/:userId/inboundVoter/:voterId',
  userApi.allowedToRemoveVoter,
  userApi.removeInboundVoter,
);
router.use(
  '/:userId*',
  permissionApi.checkAccess({ resource: 'user', groups: ['admin', 'owner'] }),
);
router.get('/:userId', userApi.toJSON);
router.put('/:userId', userApi.update);
router.delete('/:userId', permissionApi.isAdmin, userApi.remove);
router.get('/:userId/isFreeAccount', userApi.isFreeAccount);
router.get('/:userId/settings', userApi.getUserSettings);
router.get('/:userId/transactions', userApi.getUserTransactions);
router.get('/:userId/tour', userApi.getUserTour);
router.put('/:userId/tour', userApi.saveUserTour);
router.get('/:userId/templates', userApi.getUserTemplates);
router.get('/:userId/backgrounds', userApi.getUserWidgetBackgrounds);
router.get('/:userId/tuned-backgrounds', userApi.getStayTunedBackgrounds);
router.get('/:userId/header-images', userApi.getUserHeaderImages);
// @todo: Migrate tuned-backgrounds & header-images routes above to userApi.getUserImages
router.get('/:userId/plan', userApi.getPlan, planApi.toJSON);
router.delete(
  '/:userId/medium/sms',
  userApi.getPlan,
  userApi.checkPlanMedium,
  userApi.deleteUserPhoneNumbers,
  pollApi.active.findSMSPollToStop,
  pollApi.update.stop,
);
router.delete('/:userId/gamification', userApi.removeGamificationData);
router.delete('/:userId/resetVotes', userApi.resetVotesData);
// Features
router.get('/:userId/features', userApi.getFeatures, featureApi.toJSON);
router.put('/:userId/feature/property', userApi.setProperty);
router.put('/:userId/password', userApi.changePassword);

// Chat
router.use('/:userId/chat', chatRouter);

export default router;
