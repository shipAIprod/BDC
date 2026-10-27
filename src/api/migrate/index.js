import express from 'express';

import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';
import removeFakePhoneNumbers from '../../controllers/twilio/removeFakePhoneNumbers';
import fillUserFeature from '../../controllers/migrate/fillUserFeatures';
import { getTheFirstAccount, sendReply } from '../../controllers/migrate/recoverBrokenAccounts';
import * as userApi from '../users';
import * as planAPi from '../plans';
import registrationApi from '../registration';
import { addAccountNames, addLastActiveTemplate } from './userInfo';
import pollService from './poll';
import * as pollLib from '../../lib/poll';
import fillShowRepliesFeature from './fillShowRepliesFeature';
import getListPhoneNumbers from '../../controllers/twilio/getListPhoneNumbers';
import * as permissionApi from '../permissions';

const router = express.Router();

// Data-migration jobs: admins only (same check as src/api/admin/index.js).
router.use(permissionApi.isAdmin);

router.get('/addGeneralLimits', pollLib.db.addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);
router.get('/removeFakePhoneNumbers', removeFakePhoneNumbers);
router.get('/addWebPolls', pollLib.db.addWebPolls);
router.get('/fillUserFeature', fillUserFeature);
router.get('/fillMissingDataForOneAccount',
  getTheFirstAccount,
  userApi.setEventCode,
  registrationApi.setDefaultTemplates,
  registrationApi.setInitialTours,
  registrationApi.giveInitialPlan,
  planAPi.setPlanResponseLimit,
  userApi.saveUserInfo,
  registrationApi.insertUserSettings,
  registrationApi.insertEndpointSettings,
  registrationApi.addDefaultView,
  sendReply
);
router.get('/addAccountNamesToUserInfo', addAccountNames);
router.get('/addLastActiveTemplate', addLastActiveTemplate);
router.get('/addKeywordsEnabled', pollService.setKeywordEnabled);

router.get('/fillShowRepliesFeature', fillShowRepliesFeature);
router.get('/listPhoneNumbers', getListPhoneNumbers);

module.exports = router;
