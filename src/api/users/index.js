import express from 'express';
import * as controller from './users.controller';
import * as adminController from '../admin/deleteUser';

const router = express.Router();

router.get('/', controller.index);
router.get('/isFreeAccount', controller.isFreeAccount);
router.get('/settings', controller.getUserSettings);
router.get('/transactions', controller.getUserTransactions);
router.get('/me', controller.me);
router.get('/tour', controller.getUserTour);
router.put('/tour', controller.saveUserTour);
router.get('/templates', controller.getUserTemplates);
router.get('/backgrounds', controller.getUserWidgetBackgrounds);
router.post('/', controller.create);
router.delete('/scheduled/:userId', controller.isUserDeletionAuthTokenValid, adminController.deleteUserInfo);
router.get('/features', controller.getFeaturesForCurrentUser);
router.put('/feature/property', controller.setProperty);

/**
 * @todo move to routes/users/index.js (implemented in the master)
 */
router.post('/inboundVoters',
  controller.addInboundVoters
);
router.delete('/inboundVoters/all',
  controller.removeAllInboundVoters
);
router.delete('/inboundVoter/:voterId',
  controller.allowedToRemoveVoter,
  controller.removeInboundVoter
);

module.exports = router;
