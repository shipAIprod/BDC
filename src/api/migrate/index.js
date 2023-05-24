import express from 'express';

import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';
import removeFakePhoneNumbers from '../../controllers/twilio/removeFakePhoneNumbers';
import updateDDBPhoneNumbers from '../../controllers/user/DDB/updatePhoneNumbers';
import fillUserFeature from '../../controllers/migrate/fillUserFeatures';
import fillUserFeatureDDB from '../../controllers/migrate/fillUserFeaturesDDB';
import { getTheFirstAccount, sendReply } from '../../controllers/migrate/recoverBrokenAccounts';
import * as userApi from '../users';
import * as planAPi from '../plans';
import registrationApi from '../registration';
import { addAccountNames, addLastActiveTemplate } from './userInfo';
import pollService from './poll';
import fillChatFeature from './fillChatFeature';
import fillChatFeatureDDB from './fillChatFeatureDDB';
import * as pollLib from '../../lib/poll';
import fillShowRepliesFeature from './fillShowRepliesFeature';
import getListPhoneNumbers from '../../controllers/twilio/getListPhoneNumbers';
import fillChatAudioAndVideoFeaturesDDB from './fillChatAudioAndVideoFeaturesDDB';

const router = express.Router();

router.get('/addGeneralLimits', pollLib.ddb.addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);
router.get('/removeFakePhoneNumbers', removeFakePhoneNumbers);
router.get('/addRemovedPollsByHussain', pollLib.ddb.addRemovedPollsByHussain);
router.get('/addWebPolls', pollLib.ddb.addWebPolls);
router.get('/analyticsOptionSourceNewStructure', pollLib.ddb.analyticsOptionSourceNewStructure);
router.get('/updateDDBPhoneNumbers', updateDDBPhoneNumbers);
router.get('/fillUserFeature', fillUserFeature);
router.get('/fillUserFeatureDDB', fillUserFeatureDDB);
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

router.get('/fillChatFeature', fillChatFeature, fillChatFeatureDDB);
router.get('/fillShowRepliesFeature', fillShowRepliesFeature);
router.get('/listPhoneNumbers', getListPhoneNumbers);
router.get('/fillChatAudioAndVideoFeaturesDDB', fillChatAudioAndVideoFeaturesDDB);

module.exports = router;
