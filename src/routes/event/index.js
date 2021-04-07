import express from 'express';
import * as userApi from '../../api/users';
import * as permissionApi from '../../api/permissions';
import * as streamApi from '../../api/stream';

const router = express.Router();

// @Note: Use accountName here instead of userId as we will use accountName when moving to supporting multiple event codes
router.param('accountName',
  userApi.attachToRequestByAccountName
);
router.get('/:accountName/streams',
  streamApi.getAll
);
router.param('streamId',
  streamApi.attachToRequest
);
router.param('triggerType',
  streamApi.attachTriggerToRequest
);
router.get('/open/:accountName/stream/:streamId/metadata/preset/:triggerType',
  streamApi.getPresetTimedMetaData
);
router.post('/:accountName/stream/:streamId/metadata/preset/:triggerType',
  streamApi.insertPresetTimedMetaData
);
router.use('/:accountName*',
  permissionApi.checkAccess({ resource: 'user', groups: ['admin', 'owner'] })
);

module.exports = router;
