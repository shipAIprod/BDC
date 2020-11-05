import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';
import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';
import removeFakePhoneNumbers from '../../controllers/twilio/removeFakePhoneNumbers';
import addRemovedPollsByHussain from '../../controllers/poll/DDB/addRemovedPollsByHussain';
import addWebPolls from '../../controllers/poll/DDB/addWebPolls';
import analyticsOptionSourceNewStructure from '../../controllers/poll/DDB/analyticsOptionSourceNewStructure';
import updateDDBPhoneNumbers from '../../controllers/user/DDB/updatePhoneNumbers';
import fillUserFeature from '../../controllers/migrate/fillUserFeatures';
import fillUserFeatureDDB from '../../controllers/migrate/fillUserFeaturesDDB';
import { getTheFirstAccount, sendReply } from '../../controllers/migrate/recoverBrokenAccounts';
import * as userApi from '../users';
import controller from '../registration/controller';
import resourceLimitController from '../../controllers/responseLimit';
import { addAccountNames, addLastActiveTemplate } from './userInfo';
import pollService from './poll';
import fillChatFeature from './fillChatFeature';
import fillChatFeatureDDB from './fillChatFeatureDDB';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);
router.get('/removeFakePhoneNumbers', removeFakePhoneNumbers);
router.get('/addRemovedPollsByHussain', addRemovedPollsByHussain);
router.get('/addWebPolls', addWebPolls);
router.get('/analyticsOptionSourceNewStructure', analyticsOptionSourceNewStructure);
router.get('/updateDDBPhoneNumbers', updateDDBPhoneNumbers);
router.get('/fillUserFeature', fillUserFeature);
router.get('/fillUserFeatureDDB', fillUserFeatureDDB);
router.get('/fillMissingDataForOneAccount',
  getTheFirstAccount,
  userApi.setEventCode,
  controller.setDefaultTemplates,
  controller.setInitialTours,
  controller.giveInitialPlan,
  resourceLimitController.setPlanResponseLimit,
  userApi.saveUserInfo,
  controller.insertUserSettings,
  controller.insertEndpointSettings,
  controller.addDefaultView,
  sendReply
);
router.get('/addAccountNamesToUserInfo', addAccountNames);
router.get('/addLastActiveTemplate', addLastActiveTemplate);
router.get('/addKeywordsEnabled', pollService.setKeywordEnabled);

router.get('/fillChatFeature', fillChatFeature);
router.get('/fillChatFeatureDDB', fillChatFeatureDDB);

module.exports = router;
