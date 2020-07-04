import express from 'express';
import * as adminController from '../../api/admin/deleteUser';
import * as userApi from '../../api/users';
import * as permissionApi from '../../api/permissions';

const router = express.Router();

router.get('/',
  userApi.index,
  userApi.toJSON
);
router.post('/',
  userApi.create
);
router.delete('/scheduled/:userId',
  userApi.isUserDeletionAuthTokenValid,
  adminController.deleteUserInfo
);
router.get('/features',
  userApi.getUserFeatures
);
router.put('/feature/property',
  userApi.setProperty
);
router.post('/inboundVoters',
  userApi.addInboundVoters
);
router.delete('/inboundVoters/all',
  userApi.removeAllInboundVoters
);
router.delete('/inboundVoter/:voterId',
  userApi.allowedToRemoveVoter,
  userApi.removeInboundVoter
);
router.param('userId',
  userApi.attachToRequest
);
router.use('/:userId*',
  permissionApi.checkAccess({ resource: 'user', groups: ['admin', 'owner', 'self'] })
);
router.get('/:userId',
  userApi.toJSON
);
router.get('/:userId/isFreeAccount',
  userApi.isFreeAccount
);
router.get('/:userId/settings',
  userApi.getUserSettings
);
router.get('/:userId/transactions',
  userApi.getUserTransactions
);
router.get('/:userId/tour',
  userApi.getUserTour
);
router.put('/:userId/tour',
  userApi.saveUserTour
);
router.get('/:userId/templates',
  userApi.getUserTemplates
);
router.get('/:userId/backgrounds',
  userApi.getUserWidgetBackgrounds
);
router.get('/:userId/tuned-backgrounds',
  userApi.getStayTunedBackgrounds
);

module.exports = router;
